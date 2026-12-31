package lk.autocare.inventory;

import java.time.Instant;
import java.time.LocalDate;
import lk.autocare.common.error.BusinessRuleException;
import lk.autocare.common.error.ConflictException;
import lk.autocare.common.error.NotFoundException;
import lk.autocare.common.id.CodeGenerator;
import lk.autocare.common.id.CodeType;
import lk.autocare.common.paging.PageRequests;
import lk.autocare.common.paging.PageResponse;
import lk.autocare.inventory.dto.InventorySummary;
import lk.autocare.inventory.dto.ItemRequest;
import lk.autocare.inventory.dto.ItemResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Inventory items (AC-77). Quantities change only through {@link StockService} (AC-78). */
@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryItemRepository items;
    private final ItemCategoryRepository categories;
    private final StockService stock;
    private final CodeGenerator codes;
    private final JdbcClient jdbc;

    @Transactional(readOnly = true)
    public PageResponse<ItemResponse> list(
            String search, String categoryId, StockStatus status, ItemSort sort, int page, int size) {
        return PageResponse.of(
                items.search(
                        StockService.likePattern(search),
                        categoryId == null ? "" : categoryId.trim(),
                        status == null ? "" : status.name(),
                        PageRequests.of(page, size, sort.toSort())),
                ItemResponse::from);
    }

    /** Items to restock, emptiest first. */
    @Transactional(readOnly = true)
    public PageResponse<ItemResponse> lowStock(String search, int page, int size) {
        return PageResponse.of(
                items.findLowStock(
                        StockService.likePattern(search),
                        PageRequests.of(page, size, Sort.by("qtyInStock", "itemId"))),
                ItemResponse::from);
    }

    @Transactional(readOnly = true)
    public ItemResponse get(String itemId) {
        return items.findById(itemId)
                .map(ItemResponse::from)
                .orElseThrow(() -> notFound(itemId));
    }

    @Transactional(readOnly = true)
    public InventorySummary summary() {
        LocalDate monthStart = LocalDate.now(StockService.CENTRE_ZONE).withDayOfMonth(1);
        return jdbc.sql(
                        """
                        SELECT count(*) AS item_count,
                               COALESCE(sum(qty_in_stock), 0) AS total_units,
                               (SELECT COALESCE(sum(m.quantity), 0)
                                FROM stock_movement m
                                JOIN inventory_item mi ON mi.item_id = m.item_id AND NOT mi.is_deleted
                                WHERE NOT m.is_deleted AND m.movement_date >= :monthStart)
                                   AS units_changed_this_month,
                               count(*) FILTER (WHERE qty_in_stock <= low_stock_level) AS low_stock_count,
                               COALESCE(sum(unit_price * GREATEST(qty_in_stock, 0)), 0) AS inventory_value
                        FROM inventory_item
                        WHERE NOT is_deleted
                        """)
                .param("monthStart", monthStart)
                .query(InventorySummary.class)
                .single();
    }

    @Transactional
    public ItemResponse create(ItemRequest request) {
        requireFreePartNumber(request.partNumber(), null);
        InventoryItem draft = InventoryItem.create(codes.next(CodeType.INVENTORY_ITEM));
        copy(request, draft, selectableCategory(request.categoryId()));
        // Keep the returned object: it is the one Hibernate tracks. The flush comes first because
        // the movement below points at this row.
        InventoryItem item = items.saveAndFlush(draft);

        int opening = request.quantity() == null ? 0 : request.quantity();
        stock.adjustTo(item, opening, "Opening stock");
        if (item.stockStatus() != StockStatus.IN_STOCK) {
            item.raiseAlert(Instant.now());
        }
        items.flush();
        return ItemResponse.from(item);
    }

    @Transactional
    public ItemResponse update(String itemId, ItemRequest request) {
        InventoryItem item = items.findForUpdate(itemId).orElseThrow(() -> notFound(itemId));
        requireFreePartNumber(request.partNumber(), itemId);

        // An item may stay in a category that was switched off later, but not move into one
        boolean sameCategory = item.getCategory().getCategoryId().equals(request.categoryId());
        ItemCategory category =
                sameCategory ? item.getCategory() : selectableCategory(request.categoryId());

        int newQuantity = request.quantity() == null ? item.getQtyInStock() : request.quantity();
        if (newQuantity < 0 && !Boolean.TRUE.equals(request.allowBackorder())) {
            throw new BusinessRuleException(
                    "Quantity can't be below 0 unless back orders are allowed.");
        }

        boolean wasInStock = item.stockStatus() == StockStatus.IN_STOCK;
        copy(request, item, category);
        stock.adjustTo(item, newQuantity, "Item edit");
        // Covers a raised low-stock level too, where no movement is recorded
        if (wasInStock && item.stockStatus() != StockStatus.IN_STOCK) {
            item.raiseAlert(Instant.now());
        }
        items.flush();
        return ItemResponse.from(item);
    }

    /** Hides the item from lists. Job cards, invoices and its movements keep working. */
    @Transactional
    public void archive(String itemId) {
        items.findForUpdate(itemId).orElseThrow(() -> notFound(itemId)).markDeleted();
    }

    private static void copy(ItemRequest request, InventoryItem item, ItemCategory category) {
        item.changeDetails(
                category,
                request.name().trim(),
                request.partNumber().trim(),
                StockService.blankToNull(request.description()),
                request.unitPrice(),
                request.lowStockLevel(),
                Boolean.TRUE.equals(request.allowBackorder()),
                request.imageUrl(),
                StockService.blankToNull(request.qrCode()));
    }

    private ItemCategory selectableCategory(String categoryId) {
        return categories.findById(categoryId)
                .filter(ItemCategory::isSelectable)
                .orElseThrow(
                        () -> new BusinessRuleException(
                                categoryId + " is not an active inventory category."));
    }

    private void requireFreePartNumber(String partNumber, String ownItemId) {
        items.findFirstByPartNumberIgnoreCase(partNumber.trim())
                .filter(other -> !other.getItemId().equals(ownItemId))
                .ifPresent(
                        other -> {
                            throw new ConflictException(
                                    "Part number " + other.getPartNumber() + " is already used by "
                                            + other.getName() + " (" + other.getItemId() + ").");
                        });
    }

    private static NotFoundException notFound(String itemId) {
        return new NotFoundException("Item " + itemId + " was not found.");
    }
}
