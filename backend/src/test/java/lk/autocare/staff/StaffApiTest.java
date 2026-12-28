package lk.autocare.staff;

import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import lk.autocare.ApiTestSupport;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockHttpSession;

class StaffApiTest extends ApiTestSupport {

    static final String STAFF_URL = "/api/inventory/staff";

    static String details(String email, String role, String status) {
        return """
                {"firstName":"Tharindu","lastName":"Silva","dateOfBirth":"1998-04-02","gender":"MALE",
                 "email":"%s","phone":"+94771234500","city":"Galle","jobTitle":"Assistant",
                 "joiningDate":"2024-01-15","systemRole":"%s","accountStatus":"%s"}
                """.formatted(email, role, status);
    }

    static String withPassword(String details, String password) {
        return "{\"details\":" + details + ",\"temporaryPassword\":\"" + password + "\"}";
    }

    @Test
    void listsAndFilters() throws Exception {
        MockHttpSession admin = signIn(ADMIN);
        read(STAFF_URL + "?search=nimali f", admin)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].id").value("USR-0002"))
                .andExpect(jsonPath("$.items[0].systemRole").value("SERVICE_ADVISOR"))
                .andExpect(jsonPath("$.items[0].passwordHash").doesNotExist());
        read(STAFF_URL + "?role=ADMINISTRATOR", admin)
                .andExpect(jsonPath("$.items[*].systemRole", everyItem(is("ADMINISTRATOR"))));
        read(STAFF_URL + "/summary", admin).andExpect(jsonPath("$.administratorCount").value(1));
        read(STAFF_URL + "/USR-0004", admin).andExpect(status().isNotFound()); // a customer
    }

    @Test
    void newStaffMemberSignsInUntilArchived() throws Exception {
        MockHttpSession admin = signIn(ADMIN);
        String email = "tharindu@autocare.lk";
        String id = idOf(send(HttpMethod.POST, STAFF_URL,
                        withPassword(details(email, "CASHIER", "ACTIVE"), "First@2026"), admin)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.jobCardCount").value(0)));
        tryLogin(email, "First@2026").andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("STAFF"));
        read(STAFF_URL + "?search=077 123 4500", admin).andExpect(jsonPath("$.items[0].id").value(id));

        send(HttpMethod.POST, STAFF_URL,
                        withPassword(details(email.toUpperCase(), "CASHIER", "ACTIVE"), "First@2026"), admin)
                .andExpect(status().isConflict());
        send(HttpMethod.PUT, STAFF_URL + "/" + id, details(STAFF, "CASHIER", "ACTIVE"), admin)
                .andExpect(status().isConflict());

        send(HttpMethod.POST, STAFF_URL + "/" + id + "/reset-password",
                        "{\"temporaryPassword\":\"Second@2026\"}", admin)
                .andExpect(status().isNoContent());
        tryLogin(email, "First@2026").andExpect(status().isUnauthorized());

        // Promoted and renamed: signs in as ADMIN with the new email
        String newEmail = "tharindu.s@autocare.lk";
        send(HttpMethod.PUT, STAFF_URL + "/" + id, details(newEmail, "ADMINISTRATOR", "ACTIVE"), admin)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(newEmail));
        tryLogin(newEmail, "Second@2026").andExpect(jsonPath("$.user.role").value("ADMIN"));

        send(HttpMethod.PATCH, STAFF_URL + "/" + id + "/archive", "", admin).andExpect(status().isNoContent());
        tryLogin(newEmail, "Second@2026").andExpect(status().isUnauthorized());
        read(STAFF_URL + "/" + id, admin).andExpect(status().isNotFound());
    }

    @Test
    void lockedOnCreateCannotSignIn() throws Exception {
        MockHttpSession admin = signIn(ADMIN);
        String email = "locked.new@autocare.lk";
        String id = idOf(send(HttpMethod.POST, STAFF_URL,
                        withPassword(details(email, "CASHIER", "LOCKED"), "First@2026"), admin)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accountStatus").value("LOCKED")));
        tryLogin(email, "First@2026").andExpect(status().isUnauthorized());
        send(HttpMethod.PATCH, STAFF_URL + "/" + id + "/archive", "", admin).andExpect(status().isNoContent());
    }

    @Test
    void administratorsCannotShutThemselvesOut() throws Exception {
        MockHttpSession admin = signIn(ADMIN);
        String me = STAFF_URL + "/USR-0001";
        send(HttpMethod.PATCH, me + "/archive", "", admin).andExpect(status().is(422));
        send(HttpMethod.PUT, me, details(ADMIN, "ADMINISTRATOR", "DISABLED"), admin).andExpect(status().is(422));
        send(HttpMethod.PUT, me, details(ADMIN, "CASHIER", "ACTIVE"), admin).andExpect(status().is(422));
    }

    @Test
    void checksTheForm() throws Exception {
        MockHttpSession admin = signIn(ADMIN);
        String good = details("form@autocare.lk", "CASHIER", "ACTIVE");
        send(HttpMethod.POST, STAFF_URL, withPassword(good.replace("+94771234500", "0771234500"), "short"), admin)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data['details.phone']").exists())
                .andExpect(jsonPath("$.data.temporaryPassword").exists());
        send(HttpMethod.POST, STAFF_URL,
                        withPassword(good.replace("1998-04-02", "2024-06-01"), "First@2026"), admin)
                .andExpect(status().is(422));
    }

    @Test
    void onlyAdministratorsGetIn() throws Exception {
        MockHttpSession staff = signIn(STAFF);
        read(STAFF_URL, staff).andExpect(status().isForbidden());
        read(STAFF_URL + "/USR-0002", staff).andExpect(status().isForbidden());
        send(HttpMethod.POST, STAFF_URL + "/USR-0001/reset-password",
                        "{\"temporaryPassword\":\"Hacked@2026\"}", staff)
                .andExpect(status().isForbidden());
    }
}
