package lk.autocare.mechanic;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import lk.autocare.ApiTestSupport;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockHttpSession;

class MechanicApiTest extends ApiTestSupport {

    static final String URL = "/api/inventory/mechanics";

    static String mechanic(String name, String phone, String specialization, String status) {
        return """
                {"name":"%s","phone":"%s","specialization":"%s","level":"JUNIOR",
                 "joiningDate":"2025-02-01","status":"%s"}
                """.formatted(name, phone, specialization, status);
    }

    @Test
    void showsAvailabilityWorkAndHistory() throws Exception {
        MockHttpSession staff = signIn(STAFF); // every staff member may read
        read(URL + "/MEC-0003", staff)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.specialization").value("Auto Electrician"))
                .andExpect(jsonPath("$.level").value("MECHANIC"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.availability").value("ON_JOB"))
                .andExpect(jsonPath("$.currentWork", containsString("JC-0146 · Task 3")));
        read(URL + "/MEC-0003/assignments", staff)
                .andExpect(jsonPath("$[*].work", hasItem("Hybrid Battery Health Check")))
                .andExpect(jsonPath("$[0].completedAt").doesNotExist());
        // Lead of JC-0146 with no open task of their own
        read(URL + "/MEC-0001/assignments", staff).andExpect(jsonPath("$[*].kind", hasItem("JOB_LEAD")));
        // MEC-0002 finished 3 tasks: 2.15 h worked against 2.25 h estimated = -4 %
        read(URL + "/MEC-0002", staff)
                .andExpect(jsonPath("$.jobsDone").value(3))
                .andExpect(jsonPath("$.timeVsEstimate").value(-4));
        read(URL + "/MEC-0002/history?size=2", staff)
                .andExpect(jsonPath("$.totalItems").value(3))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.items.length()").value(2))
                .andExpect(jsonPath("$.items[0].completedAt").exists());
        read(URL + "/MEC-9999/history", staff).andExpect(status().isNotFound());
    }

    @Test
    void filtersAndSummary() throws Exception {
        MockHttpSession staff = signIn(STAFF);
        read(URL + "?availability=ON_JOB", staff)
                .andExpect(jsonPath("$.items[*].availability", everyItem(is("ON_JOB"))))
                .andExpect(jsonPath("$.items[*].id", hasItem("MEC-0003")));
        read(URL + "?specialization=General Mechanic&search=chenal", staff)
                .andExpect(jsonPath("$.totalItems").value(1));
        read(URL + "?search=071 666", staff).andExpect(jsonPath("$.items[0].id").value("MEC-0002"));
        read(URL + "/summary", staff)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.onJobCount").isNumber());
    }

    @Test
    void addEditStatusArchive() throws Exception {
        MockHttpSession admin = signIn(ADMIN);
        String id = idOf(send(HttpMethod.POST, URL,
                        mechanic("Sahan Test", "+94712220001", "A/C Technician", "ACTIVE"), admin)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.availability").value("AVAILABLE"))
                .andExpect(jsonPath("$.jobsDone").value(0)));

        send(HttpMethod.POST, URL, mechanic("Copy", "+94712220001", "A/C Technician", "ACTIVE"), admin)
                .andExpect(status().isConflict());
        send(HttpMethod.POST, URL, mechanic("Bad", "+94712220002", "Rocket Engineer", "ACTIVE"), admin)
                .andExpect(status().is(422));
        send(HttpMethod.POST, URL, mechanic("Bad", "0712220002", "A/C Technician", "ACTIVE"), admin)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.phone").exists());

        send(HttpMethod.PUT, URL + "/" + id,
                        mechanic("Sahan Edited", "+94712220001", "Auto Electrician", "ON_LEAVE"), admin)
                .andExpect(jsonPath("$.name").value("Sahan Edited"))
                .andExpect(jsonPath("$.availability").value("ON_LEAVE"));
        send(HttpMethod.PATCH, URL + "/" + id + "/status", "{\"status\":\"INACTIVE\"}", admin)
                .andExpect(jsonPath("$.status").value("INACTIVE"));
        send(HttpMethod.PATCH, URL + "/" + id + "/archive", "", admin).andExpect(status().isNoContent());
        read(URL + "/" + id, admin).andExpect(status().isNotFound());
    }

    @Test
    void busyMechanicsCannotBeRemoved() throws Exception {
        MockHttpSession admin = signIn(ADMIN);
        send(HttpMethod.PATCH, URL + "/MEC-0003/archive", "", admin)
                .andExpect(status().is(422))
                .andExpect(jsonPath("$.message", containsString("JC-0146")));
        send(HttpMethod.PATCH, URL + "/MEC-0003/status", "{\"status\":\"INACTIVE\"}", admin)
                .andExpect(status().is(422));
    }

    @Test
    void staffCannotChangeMechanics() throws Exception {
        MockHttpSession staff = signIn(STAFF);
        String body = mechanic("No", "+94712220009", "A/C Technician", "ACTIVE");
        send(HttpMethod.POST, URL, body, staff).andExpect(status().isForbidden());
        send(HttpMethod.PUT, URL + "/MEC-0002", body, staff).andExpect(status().isForbidden());
        send(HttpMethod.PATCH, URL + "/MEC-0002/status", "{\"status\":\"ON_LEAVE\"}", staff)
                .andExpect(status().isForbidden());
        send(HttpMethod.PATCH, URL + "/MEC-0002/archive", "", staff).andExpect(status().isForbidden());
    }
}
