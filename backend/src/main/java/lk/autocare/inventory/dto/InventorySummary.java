package lk.autocare.inventory.dto;

import java.math.BigDecimal;

/**
 * The cards on the inventory page.
 *
 * @param itemCount number of different items
 * @param totalUnits units in stock over all items
 * @param unitsChangedThisMonth stock in minus stock out since the 1st (Sri Lankan time)
 * @param lowStockCount items that are low or out of stock
 * @param inventoryValue price x quantity; back-ordered (negative) stock counts as zero
 */
public record InventorySummary(
        long itemCount,
        long totalUnits,
        long unitsChangedThisMonth,
        long lowStockCount,
        BigDecimal inventoryValue) {}
