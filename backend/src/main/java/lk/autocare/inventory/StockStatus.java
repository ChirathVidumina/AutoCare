package lk.autocare.inventory;

/** Worked out from the quantity and the low-stock level; never stored. */
public enum StockStatus {
    IN_STOCK,
    LOW_STOCK,
    OUT_OF_STOCK;

    public static StockStatus of(int quantity, int lowStockLevel) {
        if (quantity <= 0) {
            return OUT_OF_STOCK;
        }
        return quantity <= lowStockLevel ? LOW_STOCK : IN_STOCK;
    }
}
