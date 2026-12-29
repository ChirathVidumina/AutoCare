package lk.autocare.booking;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRepository extends JpaRepository<Booking, String> {

    /** Archived bookings are skipped (@SQLRestriction). */
    List<Booking> findByBookingDateAndStatusIn(
            LocalDate bookingDate, Collection<BookingStatus> statuses);
}
