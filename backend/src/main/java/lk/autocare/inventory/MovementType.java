package lk.autocare.inventory;

/** stock_movement.movement_type. */
public enum MovementType {
    /** Stock comes in, usually from a supplier. */
    RECEIPT,
    /** The store hands stock out, usually to a job card. */
    ISSUE,
    /** Parts used on a job card. Only code can create it, never the API user. */
    CONSUMPTION,
    /** A correction: stock count, damage, return to supplier. */
    ADJUSTMENT
}
