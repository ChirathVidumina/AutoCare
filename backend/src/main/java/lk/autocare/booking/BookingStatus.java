package lk.autocare.booking;

import java.util.Set;

/** booking.status (V050). */
public enum BookingStatus {
    PENDING,
    CONFIRMED,
    CHECKED_IN,
    COMPLETED,
    CANCELLED,
    NO_SHOW;

    /** Statuses that hold a bay, the same ones as the unique index ux_booking_slot in V050. */
    public static final Set<BookingStatus> ACTIVE = Set.of(PENDING, CONFIRMED, CHECKED_IN);
}
