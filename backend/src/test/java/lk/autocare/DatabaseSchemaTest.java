package lk.autocare;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.util.List;
import lk.autocare.common.settings.CentreSettingsService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

/** Checks the Flyway schema and the dev seed on a real PostgreSQL 17. */
@SpringBootTest
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
class DatabaseSchemaTest {

    @Autowired JdbcTemplate jdbc;

    @Autowired CentreSettingsService settings;

    @Test
    void allEerTablesExist() {
        List<String> tables =
                jdbc.queryForList(
                        """
                        SELECT table_name FROM information_schema.tables
                        WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
                        """,
                        String.class);
        assertThat(tables)
                .contains(
                        "role",
                        "permission",
                        "role_permission",
                        "app_user",
                        "centre_settings",
                        "staff",
                        "mechanic",
                        "customer",
                        "walk_in_customer",
                        "registered_customer",
                        "vehicle",
                        "category",
                        "service",
                        "package",
                        "package_item",
                        "customer_package",
                        "customer_package_item",
                        "inventory_item",
                        "booking",
                        "booking_item",
                        "booking_package",
                        "support_ticket",
                        "ticket_message",
                        "live_assist_session",
                        "job_card",
                        "job_task",
                        "job_card_part",
                        "job_card_photo",
                        "invoice",
                        "payment",
                        "review",
                        "notification");
    }

    @Test
    void settingsHoldVatAndServiceCharge() {
        var s = settings.get();
        assertThat(s.getTaxRate()).isEqualByComparingTo("18.00");
        assertThat(s.getServiceCharge()).isEqualByComparingTo("500.00");
    }

    @Test
    void seededJobCardMatchesFigmaTotal() {
        BigDecimal subtotalWithCharge =
                jdbc.queryForObject(
                        """
                        SELECT (SELECT sum(labour_cost) FROM job_task WHERE job_card_id = 'JC-0146')
                            + (SELECT sum(quantity * unit_price) FROM job_card_part WHERE job_card_id = 'JC-0146')
                            + 500
                        """,
                        BigDecimal.class);
        BigDecimal vat = CentreSettingsService.vatOn(subtotalWithCharge, new BigDecimal("18.00"));

        assertThat(subtotalWithCharge).isEqualByComparingTo("47600.00");
        assertThat(vat).isEqualByComparingTo("8568.00");
        assertThat(subtotalWithCharge.add(vat)).isEqualByComparingTo("56168.00");
    }

    @Test
    void loginViewGivesNamesFromStaffAndCustomers() {
        String admin =
                jdbc.queryForObject(
                        "SELECT full_name FROM v_login_account WHERE email = 'admin@autocare.lk'",
                        String.class);
        String customer =
                jdbc.queryForObject(
                        "SELECT full_name FROM v_login_account WHERE email = 'amila.r@gmail.com'",
                        String.class);
        assertThat(admin).isEqualTo("Kasun Perera");
        assertThat(customer).isEqualTo("Amila Ranathunga");
    }
}
