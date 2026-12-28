package lk.autocare.inventory;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import lk.autocare.common.audit.AuditableEntity;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.SQLRestriction;

/** One spare part or consumable (V040, V500). Stock changes only through StockService. */
@Entity
@Table(name = "inventory_item")
@SQLRestriction("is_deleted = false")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class InventoryItem extends AuditableEntity {

    @Id
    @Column(name = "item_id", length = 10)
    private String itemId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private ItemCategory category;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "part_number", nullable = false, length = 40)
    private String partNumber;

    @Column(name = "description")
    private String description;

    @Column(name = "unit_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice;

    @Column(name = "qty_in_stock", nullable = false)
    private Integer qtyInStock = 0;

    @Column(name = "low_stock_level", nullable = false)
    private Integer lowStockLevel = 0;

    @Column(name = "allow_backorder", nullable = false)
    private boolean allowBackorder;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "qr_code", length = 60)
    private String qrCode;

    /** When the item last went from in stock to low or out of stock. */
    @Column(name = "last_alert_at")
    private Instant lastAlertAt;

    /** A new item with no stock yet; the opening quantity is added as a movement. */
    public static InventoryItem create(String itemId) {
        InventoryItem item = new InventoryItem();
        item.itemId = itemId;
        return item;
    }

    public void changeDetails(
            ItemCategory category,
            String name,
            String partNumber,
            String description,
            BigDecimal unitPrice,
            int lowStockLevel,
            boolean allowBackorder,
            String imageUrl,
            String qrCode) {
        this.category = category;
        this.name = name;
        this.partNumber = partNumber;
        this.description = description;
        this.unitPrice = unitPrice;
        this.lowStockLevel = lowStockLevel;
        this.allowBackorder = allowBackorder;
        this.imageUrl = imageUrl;
        this.qrCode = qrCode;
    }

    void setQtyInStock(int quantity) {
        this.qtyInStock = quantity;
    }

    void raiseAlert(Instant at) {
        this.lastAlertAt = at;
    }

    public StockStatus stockStatus() {
        return StockStatus.of(qtyInStock, lowStockLevel);
    }
}
