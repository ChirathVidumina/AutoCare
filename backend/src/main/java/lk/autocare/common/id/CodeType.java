package lk.autocare.common.id;

/** Each readable ID: its prefix and the PostgreSQL sequence behind it (V003). */
public enum CodeType {
    USER("USR", "user_seq"),
    CUSTOMER("CUS", "customer_seq"),
    VEHICLE("VEH", "vehicle_seq"),
    MECHANIC("MEC", "mechanic_seq"),
    CATEGORY("CAT", "category_seq"),
    SERVICE("SRV", "service_seq"),
    PACKAGE("PKG", "package_seq"),
    CUSTOMER_PACKAGE("CPK", "customer_package_seq"),
    INVENTORY_ITEM("IT", "inventory_item_seq"),
    STOCK_MOVEMENT("SM", "stock_movement_seq"), // V500
    BOOKING("BKG", "booking_seq"),
    JOB_CARD("JC", "job_card_seq"),
    INVOICE("INV", "invoice_seq"),
    PAYMENT("PAY", "payment_seq"),

    REVIEW("REV", "review_seq"),
    TICKET("TKT", "ticket_seq"),
    LIVE_SESSION("LAS", "live_session_seq"),
    NOTIFICATION("NTF", "notification_seq");

    private final String prefix;
    private final String sequence;

    CodeType(String prefix, String sequence) {
        this.prefix = prefix;
        this.sequence = sequence;
    }

    public String prefix() {
        return prefix;
    }

    String sequence() {
        return sequence;
    }
}
