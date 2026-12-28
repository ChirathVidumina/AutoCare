package lk.autocare.inventory;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDate;
import lk.autocare.common.paging.PageResponse;
import lk.autocare.inventory.dto.InventorySummary;
import lk.autocare.inventory.dto.ItemRequest;
import lk.autocare.inventory.dto.ItemResponse;
import lk.autocare.inventory.dto.MovementRequest;
import lk.autocare.inventory.dto.MovementResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Reading is open to all staff; changes need an administrator or a store keeper. */
@Tag(name = "Inventory", description = "Items, stock movements and low-stock alerts")
@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private static final String CAN_MANAGE = "@staffAccess.canManageInventory(authentication)";

    private final InventoryService inventory;
    private final StockService stock;

    @GetMapping("/items")
    @Operation(summary = "List items. Search by name or part number.")
    public PageResponse<ItemResponse> listItems(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) StockStatus status,
            @RequestParam(defaultValue = "ID") ItemSort sort,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return inventory.list(search, categoryId, status, sort, page, size);
    }

    @GetMapping("/items/{id}")
    @Operation(summary = "Get one item")
    public ItemResponse getItem(@PathVariable String id) {
        return inventory.get(id);
    }

    @PostMapping("/items")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize(CAN_MANAGE)
    @Operation(summary = "Add an item. The quantity is recorded as opening stock.")
    public ItemResponse createItem(@Valid @RequestBody ItemRequest body) {
        return inventory.create(body);
    }

    @PutMapping("/items/{id}")
    @PreAuthorize(CAN_MANAGE)
    @Operation(summary = "Edit an item. A changed quantity is recorded as an adjustment.")
    public ItemResponse updateItem(@PathVariable String id, @Valid @RequestBody ItemRequest body) {
        return inventory.update(id, body);
    }

    @PatchMapping("/items/{id}/archive")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize(CAN_MANAGE)
    @Operation(summary = "Archive an item (soft delete)")
    public void archiveItem(@PathVariable String id) {
        inventory.archive(id);
    }

    @GetMapping("/summary")
    @Operation(summary = "Totals for the cards on the inventory page")
    public InventorySummary summary() {
        return inventory.summary();
    }

    @GetMapping("/low-stock")
    @Operation(summary = "Items that are low or out of stock, emptiest first")
    public PageResponse<ItemResponse> lowStock(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return inventory.lowStock(search, page, size);
    }

    @GetMapping("/movements")
    @Operation(summary = "List stock movements, newest first. Dates are yyyy-MM-dd, both included.")
    public PageResponse<MovementResponse> listMovements(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) MovementType type,
            @RequestParam(required = false) String itemId,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return stock.list(search, type, itemId, from, to, page, size);
    }

    @PostMapping("/movements")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize(CAN_MANAGE)
    @Operation(summary = "Record a receipt, issue or adjustment and change the stock")
    public MovementResponse recordMovement(@Valid @RequestBody MovementRequest body) {
        return stock.record(body);
    }
}
