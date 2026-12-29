package lk.autocare.booking;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.TimeZone;
import lk.autocare.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

/** Whole app + real PostgreSQL 17. Bookings added by a test are rolled back after it. */
@SpringBootTest
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
@Transactional
@WithMockUser(roles = "STAFF")
class BookingAvailabilityApiTest {

    static final LocalDate TODAY = LocalDate.now(ZoneId.of("Asia/Colombo"));
    static final LocalDate DAY = TODAY.plusDays(30);

    @Autowired WebApplicationContext context;
    @Autowired JdbcTemplate jdbc;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    ResultActions availability(Object date) throws Exception {
        return mvc.perform(get("/api/bookings/availability").param("date", date.toString()));
    }

    /** A booking at 08:00-09:00 on DAY. */
    void insertBooking(String id, int bay, String status, boolean archived) {
        jdbc.update(
                """
                INSERT INTO booking (booking_id, customer_id, vehicle_id, booking_date, start_time,
                                     end_time, bay_no, status, cancel_reason, is_deleted)
                SELECT ?, customer_id, vehicle_id, ?, '08:00', '09:00', ?, ?, 'Test', ?
                FROM vehicle ORDER BY vehicle_id LIMIT 1
                """,
                id, DAY, bay, status, archived);
    }

    @Test
    void emptyDayUsesTheCentreSettings() throws Exception {
        availability(DAY)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.date").value(DAY.toString()))
                .andExpect(jsonPath("$.slots", hasSize(9)))
                .andExpect(jsonPath("$.slots[0].startTime").value("08:00"))
                .andExpect(jsonPath("$.slots[0].endTime").value("09:00"))
                .andExpect(jsonPath("$.slots[0].availableBays").value(4))
                .andExpect(jsonPath("$.slots[8].startTime").value("16:00"));
    }

    /** CI runs in UTC and laptops in Sri Lanka time: both must read 08:00 as 08:00. */
    @ParameterizedTest
    @ValueSource(strings = {"UTC", "Asia/Colombo"})
    void timesDoNotShiftWithTheServerTimeZone(String zone) throws Exception {
        insertBooking("BKG-T001", 1, "CONFIRMED", false);
        TimeZone original = TimeZone.getDefault();
        TimeZone.setDefault(TimeZone.getTimeZone(zone));
        try {
            availability(DAY)
                    .andExpect(jsonPath("$.slots[0].startTime").value("08:00"))
                    .andExpect(jsonPath("$.slots[0].availableBays").value(3))
                    .andExpect(jsonPath("$.slots[1].availableBays").value(4));
        } finally {
            TimeZone.setDefault(original);
        }
    }

    @Test
    void onlyActiveBookingsTakeABay() throws Exception {
        insertBooking("BKG-T001", 1, "PENDING", false);
        insertBooking("BKG-T002", 2, "CONFIRMED", false);
        insertBooking("BKG-T003", 3, "CHECKED_IN", false);
        insertBooking("BKG-T004", 4, "CANCELLED", false);
        insertBooking("BKG-T005", 4, "COMPLETED", false);
        insertBooking("BKG-T006", 4, "NO_SHOW", false);
        insertBooking("BKG-T007", 4, "CONFIRMED", true); // archived

        availability(DAY)
                .andExpect(jsonPath("$.slots[0].startTime").value("08:00"))
                .andExpect(jsonPath("$.slots[0].availableBays").value(1));
    }

    @Test
    void fullSlotIsHidden() throws Exception {
        for (int bay = 1; bay <= 4; bay++) {
            insertBooking("BKG-T00" + bay, bay, "CONFIRMED", false);
        }

        availability(DAY)
                .andExpect(jsonPath("$.slots", hasSize(8)))
                .andExpect(jsonPath("$.slots[0].startTime").value("09:00"));
    }

    @Test
    void pastDateIs422() throws Exception {
        availability(TODAY.minusDays(1))
                .andExpect(status().is(422))
                .andExpect(jsonPath("$.message").value("Please choose today or a future date."));
    }

    @ParameterizedTest
    @ValueSource(strings = {"30-12-2026", "2026-02-30", "tomorrow"})
    void invalidDateIs400(String date) throws Exception {
        availability(date)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid value for 'date'."));
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/bookings/availability", "/api/bookings/availability?date="})
    void missingDateIs400(String url) throws Exception {
        mvc.perform(get(url))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("'date' is required."));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void customersCanSeeAvailabilityButNoOtherBookingAddress() throws Exception {
        availability(DAY).andExpect(status().isOk());
        mvc.perform(get("/api/bookings")).andExpect(status().isForbidden());
    }

    @Test
    @WithAnonymousUser
    void signedOutIs401() throws Exception {
        availability(DAY)
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Please sign in to continue."));
    }
}
