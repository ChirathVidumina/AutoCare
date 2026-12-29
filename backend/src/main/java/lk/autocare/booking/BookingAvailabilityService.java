package lk.autocare.booking;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import lk.autocare.booking.dto.AvailabilityResponse;
import lk.autocare.booking.dto.SlotResponse;
import lk.autocare.common.error.BusinessRuleException;
import lk.autocare.common.settings.CentreSettings;
import lk.autocare.common.settings.CentreSettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Works out which time slots can still be booked (M4-01). */
@Service
@RequiredArgsConstructor
public class BookingAvailabilityService {

    /** The centre's own time, so "today" is right even when the server runs in UTC. */
    private static final ZoneId CENTRE_ZONE = ZoneId.of("Asia/Colombo");

    private static final int MINUTES_PER_HOUR = 60;

    private final CentreSettingsService settingsService;
    private final BookingRepository bookings;

    @Transactional(readOnly = true)
    public AvailabilityResponse getAvailability(LocalDate date) {
        return getAvailability(date, LocalDateTime.now(CENTRE_ZONE));
    }

    /** The current time is a parameter so tests can choose it. */
    AvailabilityResponse getAvailability(LocalDate date, LocalDateTime now) {
        if (date.isBefore(now.toLocalDate())) {
            throw new BusinessRuleException("Please choose today or a future date.");
        }

        CentreSettings settings = settingsService.get();
        List<Booking> active =
                bookings.findByBookingDateAndStatusIn(date, BookingStatus.ACTIVE);

        // Minutes since midnight: adding to a LocalTime near midnight would wrap to the next day
        int closing = minuteOfDay(settings.getClosingTime());
        int length = settings.getSlotMinutes();
        List<SlotResponse> slots = new ArrayList<>();

        // Only full slots: 08:00-17:30 with 60 minutes ends with 16:00-17:00
        for (int m = minuteOfDay(settings.getOpeningTime()); m + length <= closing; m += length) {
            LocalTime start = timeAt(m);
            LocalTime end = timeAt(m + length);
            if (!date.atTime(start).isAfter(now)) {
                continue; // already started
            }
            int free = settings.getBayCount() - busyBays(active, start, end, settings.getBayCount());
            if (free > 0) {
                slots.add(new SlotResponse(start, end, free));
            }
        }
        return new AvailabilityResponse(date, slots);
    }

    /** Bays with a booking that overlaps the slot. A long booking counts in every slot it touches. */
    private static int busyBays(
            List<Booking> active, LocalTime start, LocalTime end, int bayCount) {
        return (int)
                active.stream()
                        .filter(b -> b.getStartTime().isBefore(end) && b.getEndTime().isAfter(start))
                        .map(Booking::getBayNo)
                        .filter(bay -> bay <= bayCount) // a bay that was later removed
                        .distinct()
                        .count();
    }

    private static int minuteOfDay(LocalTime time) {
        return time.getHour() * MINUTES_PER_HOUR + time.getMinute();
    }

    private static LocalTime timeAt(int minuteOfDay) {
        return LocalTime.of(minuteOfDay / MINUTES_PER_HOUR, minuteOfDay % MINUTES_PER_HOUR);
    }
}
