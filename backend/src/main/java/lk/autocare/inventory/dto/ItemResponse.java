package lk.autocare.inventory.dto;

import java.math.BigDecimal;
import java.time.Instant;
import lk.autocare.inventory.InventoryItem;
import lk.autocare.inventory.StockStatus;

/** One inventory item. */
public record ItemResponse(
        String id,
        String name,
        String partNumber,
        String categoryId,
        String categoryName,
        String description,
        BigDecimal unitPrice,
        int quantity,
        int lowStockLevel,
        StockStatus status,
        boolean allowBackorder,
        String imageUrl,
        String qrCode,
        Instant lastAlertAt,
        String createdBy,
        Instant createdAt,
        String updatedBy,
        Instant updatedAt) {

    public static ItemResponse from(InventoryItem i) {
        return new ItemResponse(
                i.getItemId(),
                i.getName(),
                i.getPartNumber(),
                i.getCategory().getCategoryId(),
                i.getCategory().getName(),
                i.getDescription(),
                i.getUnitPrice(),
                i.getQtyInStock(),
                i.getLowStockLevel(),
                i.stockStatus(),
                i.isAllowBackorder(),
                i.getImageUrl(),
                i.getQrCode(),
                i.getLastAlertAt(),
                i.getCreatedBy(),
                i.getCreatedAt(),
                i.getUpdatedBy(),
                i.getUpdatedAt());
    }
}
