package lk.autocare.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import lk.autocare.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

/**
 * Whole app + real PostgreSQL 17 (Testcontainers) + the dev seed from Member A
 * (admin@autocare.lk, staff@autocare.lk, password ChangeMe@2026).
 * Checks login, sessions, CSRF, roles and the error JSON together.
 */
@SpringBootTest
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
class AuthAndUserApiTest {

    static final String PASSWORD = "ChangeMe@2026";

    @Autowired WebApplicationContext context;

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    /** Signs in like the React app and returns the session (the JSESSIONID cookie). */
    MockHttpSession signIn(String email) throws Exception {
        return (MockHttpSession) mvc.perform(post("/api/auth/login").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + PASSWORD + "\"}"))
                .andExpect(status().isOk())
                .andReturn()
                .getRequest()
                .getSession(false);
    }

    @Test
    void meWithoutLoginIs401Json() throws Exception {
        mvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Please sign in to continue."));
    }

    @Test
    void loginWithoutCsrfTokenIs403() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@autocare.lk\",\"password\":\"x\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value(
                        "Your security token is missing or expired. Refresh the page and try again."));
    }

    @Test
    void wrongPasswordIs401WithFriendlyMessage() throws Exception {
        mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@autocare.lk\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Email or password is incorrect."));
    }

    @Test
    void unknownEmailGivesTheSameMessage() throws Exception {
        mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"nobody@autocare.lk\",\"password\":\"x\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Email or password is incorrect."));
    }

    @Test
    void emptyLoginFormShowsFieldErrors() throws Exception {
        mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"\",\"password\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.email").exists())
                .andExpect(jsonPath("$.data.password").value("Password is required"));
    }

    @Test
    void loginReturnsProfileAndSessionWorksForMe() throws Exception {
        mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"Admin@AutoCare.lk\",\"password\":\"" + PASSWORD + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.id").value("USR-0001"))
                .andExpect(jsonPath("$.user.name").value("Kasun Perera"))
                .andExpect(jsonPath("$.user.role").value("ADMIN"));

        MockHttpSession session = signIn("staff@autocare.lk");
        mvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Nimali Fernando"))
                .andExpect(jsonPath("$.role").value("STAFF"));
    }

    @Test
    void logoutEndsTheSession() throws Exception {
        MockHttpSession session = signIn("staff@autocare.lk");
        mvc.perform(post("/api/auth/logout").with(csrf()).session(session))
                .andExpect(status().isOk());
        assertThat(session.isInvalid()).isTrue();
        // A new request without the old cookie is not signed in
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "STAFF")
    void staffCannotListUsers() throws Exception {
        mvc.perform(get("/api/users"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("You do not have permission to do this."));
    }

    @Test
    void adminListsUsersWithNames() throws Exception {
        MockHttpSession admin = signIn("admin@autocare.lk");
        mvc.perform(get("/api/users").param("search", "nimali").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].id").value("USR-0002"))
                .andExpect(jsonPath("$.items[0].name").value("Nimali Fernando"))
                .andExpect(jsonPath("$.items[0].status").value("ACTIVE"));
    }

    @Test
    void lockedAccountCannotSignIn() throws Exception {
        MockHttpSession admin = signIn("admin@autocare.lk");
        mvc.perform(patch("/api/users/USR-0003/status").with(csrf()).session(admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"LOCKED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("LOCKED"));
        try {
            mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                            .content("{\"email\":\"cashier@autocare.lk\",\"password\":\"" + PASSWORD + "\"}"))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.message").value("This account is locked. Please contact the admin."));
        } finally {
            // Put the seed back the way it was, so other tests are not affected
            mvc.perform(patch("/api/users/USR-0003/status").with(csrf()).session(admin)
                            .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"ACTIVE\"}"))
                    .andExpect(status().isOk());
        }
    }

    @Test
    void adminCannotLockThemselves() throws Exception {
        MockHttpSession admin = signIn("admin@autocare.lk");
        mvc.perform(patch("/api/users/USR-0001/status").with(csrf()).session(admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"DISABLED\"}"))
                .andExpect(status().is(422))
                .andExpect(jsonPath("$.message").value("You can't lock or disable your own account."));
    }

    @Test
    void missingStatusIsAFieldError() throws Exception {
        MockHttpSession admin = signIn("admin@autocare.lk");
        mvc.perform(patch("/api/users/USR-0002/status").with(csrf()).session(admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.status").value("Status is required"));
    }
}
