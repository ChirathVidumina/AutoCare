package lk.autocare;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

/** Whole app + real PostgreSQL + dev seed. Test classes that extend this share one database. */
@SpringBootTest
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
public abstract class ApiTestSupport {

    protected static final String ADMIN = "admin@autocare.lk";
    protected static final String STAFF = "staff@autocare.lk";
    protected static final String PASSWORD = "ChangeMe@2026";

    @Autowired WebApplicationContext context;
    @Autowired protected JdbcClient jdbc;

    protected MockMvc mvc;

    @BeforeEach
    void setUpMvc() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    protected ResultActions tryLogin(String email, String password) throws Exception {
        return send(
                HttpMethod.POST,
                "/api/auth/login",
                "{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}",
                new MockHttpSession());
    }

    protected MockHttpSession signIn(String email) throws Exception {
        return (MockHttpSession)
                tryLogin(email, PASSWORD)
                        .andExpect(status().isOk())
                        .andReturn()
                        .getRequest()
                        .getSession(false);
    }

    protected ResultActions send(HttpMethod method, String url, String json, MockHttpSession session)
            throws Exception {
        return mvc.perform(
                request(method, url)
                        .with(csrf())
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json));
    }

    protected ResultActions read(String url, MockHttpSession session) throws Exception {
        return mvc.perform(get(url).session(session));
    }

    protected static String idOf(ResultActions result) throws Exception {
        return JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.id");
    }
}
