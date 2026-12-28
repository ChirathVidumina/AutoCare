package lk.autocare.inventory;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Collection;
import java.util.EnumSet;
import java.util.Locale;
import java.util.Set;
import lk.autocare.common.error.BusinessRuleException;
import lk.autocare.common.error.NotFoundException;
import lk.autocare.common.id.CodeGenerator;
import lk.autocare.common.id.CodeType;
import lk.autocare.common.paging.PageRequests;
import lk.autocare.common.paging.PageResponse;
import lk.autocare.inventory.dto.MovementRequest;
import lk.autocare.inventory.dto.MovementResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The only place that changes stock. Each change locks the item, checks the balance, writes one
 * stock_movement row and raises the low-stock alert, all in one transaction.
 */
@Service
@RequiredArgsConstructor
public class StockService {

    /** "Today" and "this month" mean the service centre's calendar, not the server's. */
    static final ZoneId CENTRE_ZONE = ZoneId.of("Asia/Colombo");

    private static final LocalDate FIRST_DAY = LocalDate.of(2000, 1, 1);
    private static final LocalDate LAST_DAY = LocalDate.of(9999, 12, 31);

    private final InventoryItemRepository items;
    private final StockMovementRepository movements;
    private final StockMovementRowRepository rows;
    private final CodeGenerator codes;
    private final JdbcClient jdbc;

    @Transactional(readOnly = true)
    public PageResponse<MovementResponse> list(
            String search,
            MovementType type,
            String itemId,
            LocalDate from,
            LocalDate to,
            int page,
            int size) {
        Collection<MovementType> types =
                type == null ? EnumSet.allOf(MovementType.class) : Set.of(type);
        var newestFirst = Sort.by("movementDate", "recordedAt", "movementId").descending();
        return PageResponse.of(
                rows.search(
                        types,
                        from == null ? FIRST_DAY : from,
                        to == null ? LAST_DAY : to,
                        itemId == null ? "" : itemId.trim(),
                        likePattern(search),
                        PageRequests.of(page, size, newestFirst)),
                MovementResponse::from);
    }

    /** A receipt, issue or adjustment entered by a person. */
    @Transactional
    public MovementResponse record(MovementRequest request) {
        LocalDate today = LocalDate.now(CENTRE_ZONE);
        LocalDate date = request.date() == null ? today : request.date();
        if (date.isAfter(today)) {
            throw new BusinessRuleException("The date can't be in the future.");
        }
        String reference = blankToNull(request.reference());
        int change = signedChange(request.type(), request.quantity());
        if (request.type() == MovementType.ISSUE && reference != null) {
            requireOpenJobCard(reference);
        }

        InventoryItem item = lock(request.itemId());
        StockMovement saved =
                apply(item, request.type(), change, date, reference, blankToNull(request.notes()));
        movements.flush();
        return rows.findById(saved.getMovementId()).map(MovementResponse::from).orElseThrow();
    }

    /**
     * For M2: call this inside your own transaction when a part is used on a job card. Don't also
     * record an issue for the same part, or the stock goes down twice.
     */
    @Transactional
    public void consumeForJobCard(String itemId, int quantity, String jobCardId) {
        if (quantity < 1) {
            throw new BusinessRuleException("Quantity must be at least 1.");
        }
        apply(
                lock(itemId),
                MovementType.CONSUMPTION,
                -quantity,
                LocalDate.now(CENTRE_ZONE),
                jobCardId,
                null);
    }

    /** Sets the stock to a counted or opening quantity. Does nothing when it is already right. */
    void adjustTo(InventoryItem lockedItem, int newQuantity, String reason) {
        int change = newQuantity - lockedItem.getQtyInStock();
        if (change != 0) {
            apply(
                    lockedItem,
                    MovementType.ADJUSTMENT,
                    change,
                    LocalDate.now(CENTRE_ZONE),
                    reason,
                    null);
        }
    }

    private StockMovement apply(
            InventoryItem item,
            MovementType type,
            int change,
            LocalDate date,
            String reference,
            String notes) {
        int before = item.getQtyInStock();
        int after = Math.addExact(before, change);
        if (change < 0 && after < 0 && !item.isAllowBackorder()) {
            throw new BusinessRuleException(
                    "Only " + Math.max(0, before) + " of " + item.getName() + " in stock.");
        }

        boolean wasInStock = item.stockStatus() == StockStatus.IN_STOCK;
        item.setQtyInStock(after);
        if (wasInStock && item.stockStatus() != StockStatus.IN_STOCK) {
            item.raiseAlert(Instant.now());
        }
        return movements.save(
                new StockMovement(
                        codes.next(CodeType.STOCK_MOVEMENT),
                        item.getItemId(),
                        type,
                        change,
                        after,
                        date,
                        reference,
                        notes));
    }

    private static int signedChange(MovementType type, int quantity) {
        return switch (type) {
            case CONSUMPTION ->
                    throw new BusinessRuleException(
                            "Consumption is recorded from job cards. Choose receipt, issue or adjustment.");
            case ADJUSTMENT -> {
                if (quantity == 0) {
                    throw new BusinessRuleException("Quantity can't be 0.");
                }
                yield quantity;
            }
            case RECEIPT, ISSUE -> {
                if (quantity < 1) {
                    throw new BusinessRuleException("Quantity must be at least 1.");
                }
                yield type == MovementType.ISSUE ? -quantity : quantity;
            }
        };
    }

    private InventoryItem lock(String itemId) {
        return items.findForUpdate(itemId)
                .orElseThrow(() -> new NotFoundException("Item " + itemId + " was not found."));
    }

    private void requireOpenJobCard(String jobCardId) {
        boolean open =
                jdbc.sql(
                                """
                                SELECT EXISTS (
                                    SELECT 1 FROM job_card
                                    WHERE job_card_id = :id AND NOT is_deleted
                                      AND status IN ('OPEN', 'IN_PROGRESS'))
                                """)
                        .param("id", jobCardId)
                        .query(Boolean.class)
                        .single();
        if (!open) {
            throw new BusinessRuleException(jobCardId + " is not an open job card.");
        }
    }

    static String likePattern(String search) {
        return search == null || search.isBlank()
                ? ""
                : "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
    }

    static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.trim();
    }
}
