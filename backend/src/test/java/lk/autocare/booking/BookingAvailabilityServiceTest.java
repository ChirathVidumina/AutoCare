package lk.autocare.booking;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import lk.autocare.booking.dto.SlotResponse;
import lk.autocare.common.error.BusinessRuleException;
import lk.autocare.common.settings.CentreSettings;
import lk.autocare.common.settings.CentreSettingsService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** Slot rules only: no database, and the current time is chosen by each test. */
@ExtendWith(MockitoExtension.class)
class BookingAvailabilityServiceTest {

    static final LocalDate TODAY = LocalDate.of(2026, 12, 30);
    static final LocalDate TOMORROW = TODAY.plusDays(1);
    static final LocalDateTime NOW = TODAY.atTime(10, 15);

    @Mock CentreSettingsService settingsService;
    @Mock BookingRepository bookings;
    @InjectMocks BookingAvailabilityService service;

    void centre(String opening, String closing, int slotMinutes, int bays) {
        CentreSettings settings = mock(CentreSettings.class);
        when(settings.getOpeningTime()).thenReturn(LocalTime.parse(opening));
        when(settings.getClosingTime()).thenReturn(LocalTime.parse(closing));
        when(settings.getSlotMinutes()).thenReturn((short) slotMinutes);
        lenient().when(settings.getBayCount()).thenReturn((short) bays);
        when(settingsService.get()).thenReturn(settings);
    }

    static Booking booking(String start, String end, int bay) {
        Booking b = mock(Booking.class);
        lenient().when(b.getStartTime()).thenReturn(LocalTime.parse(start));
        lenient().when(b.getEndTime()).thenReturn(LocalTime.parse(end));
        lenient().when(b.getBayNo()).thenReturn((short) bay);
        return b;
    }

    void booked(LocalDate date, Booking... list) {
        when(bookings.findByBookingDateAndStatusIn(date, BookingStatus.ACTIVE))
                .thenReturn(List.of(list));
    }

    List<SlotResponse> slots(LocalDate date, LocalDateTime now) {
        return service.getAvailability(date, now).slots();
    }

    static SlotResponse slot(String start, String end, int free) {
        return new SlotResponse(LocalTime.parse(start), LocalTime.parse(end), free);
    }

    @Test
    void emptyDayHasEveryFullSlotAndDropsTheLastHalfHour() {
        centre("08:00", "17:30", 60, 4);

        List<SlotResponse> slots = slots(TOMORROW, NOW);

        assertThat(slots).hasSize(9).allMatch(s -> s.availableBays() == 4);
        assertThat(slots.getFirst()).isEqualTo(slot("08:00", "09:00", 4));
        assertThat(slots.getLast()).isEqualTo(slot("16:00", "17:00", 4));
    }

    @Test
    void bookingsReduceFreeBaysAndFullSlotsAreHidden() {
        centre("08:00", "11:00", 60, 2);
        Booking first = booking("08:00", "09:00", 1);
        Booking fullA = booking("09:00", "10:00", 1);
        Booking fullB = booking("09:00", "10:00", 2);
        booked(TOMORROW, first, fullA, fullB);

        assertThat(slots(TOMORROW, NOW))
                .containsExactly(slot("08:00", "09:00", 1), slot("10:00", "11:00", 2));
    }

    @Test
    void longBookingUsesItsBayInEverySlotItOverlaps() {
        centre("08:00", "12:00", 60, 2);
        Booking longOne = booking("08:30", "10:30", 1);
        booked(TOMORROW, longOne);

        assertThat(slots(TOMORROW, NOW))
                .extracting(SlotResponse::availableBays)
                .containsExactly(1, 1, 1, 2);
    }

    @Test
    void sameBayTwiceInOneSlotCountsOnceAndRemovedBaysAreIgnored() {
        centre("08:00", "09:00", 60, 2);
        Booking a = booking("08:00", "08:30", 1);
        Booking b = booking("08:30", "09:00", 1);
        Booking removedBay = booking("08:00", "09:00", 3);
        booked(TOMORROW, a, b, removedBay);

        assertThat(slots(TOMORROW, NOW)).containsExactly(slot("08:00", "09:00", 1));
    }

    @Test
    void todayHidesSlotsThatHaveStarted() {
        centre("08:00", "13:00", 60, 1);

        assertThat(slots(TODAY, NOW)) // 10:15
                .extracting(SlotResponse::startTime)
                .containsExactly(LocalTime.of(11, 0), LocalTime.of(12, 0));
    }

    @Test
    void slotStartingExactlyNowHasStarted() {
        centre("08:00", "13:00", 60, 1);

        assertThat(slots(TODAY, TODAY.atTime(11, 0)))
                .extracting(SlotResponse::startTime)
                .containsExactly(LocalTime.of(12, 0));
    }

    @Test
    void afterClosingTodayIsEmpty() {
        centre("08:00", "17:30", 60, 4);

        assertThat(slots(TODAY, TODAY.atTime(18, 0))).isEmpty();
    }

    @Test
    void closingNearMidnightDoesNotWrapToTheNextDay() {
        centre("22:00", "23:59", 60, 1);

        assertThat(slots(TOMORROW, NOW)).containsExactly(slot("22:00", "23:00", 1));
    }

    @Test
    void pastDateIsRejected() {
        assertThatThrownBy(() -> service.getAvailability(TODAY.minusDays(1), NOW))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessage("Please choose today or a future date.");
        verifyNoInteractions(settingsService, bookings);
    }
}
