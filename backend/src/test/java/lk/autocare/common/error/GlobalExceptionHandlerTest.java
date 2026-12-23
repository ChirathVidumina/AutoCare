package lk.autocare.common.error;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lk.autocare.common.web.TraceIdFilter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** Fast test: no Spring context, no database. Checks the JSON for each kind of error. */
class GlobalExceptionHandlerTest {

    MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.standaloneSetup(new ThrowingController())
                .setControllerAdvice(new GlobalExceptionHandler())
                .addFilters(new TraceIdFilter())
                .build();
    }

    @Test
    void notFoundIs404WithMessageAndTraceId() throws Exception {
        mvc.perform(get("/t/not-found").header("X-Trace-Id", "tr-test-1"))
                .andExpect(status().isNotFound())
                .andExpect(header().string("X-Trace-Id", "tr-test-1"))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Customer CUS-0099 was not found."))
                .andExpect(jsonPath("$.traceId").value("tr-test-1"));
    }

    @Test
    void conflictIs409() throws Exception {
        mvc.perform(get("/t/conflict")).andExpect(status().isConflict());
    }

    @Test
    void businessRuleIs422() throws Exception {
        mvc.perform(get("/t/rule"))
                .andExpect(status().is(422))
                .andExpect(jsonPath("$.message").value("Customers with open job cards can't be archived."));
    }

    @Test
    void validationErrorsListEachField() throws Exception {
        mvc.perform(post("/t/valid").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Please check the highlighted fields."))
                .andExpect(jsonPath("$.data.name").value("Name is required"));
    }

    @Test
    void brokenJsonIs400() throws Exception {
        mvc.perform(post("/t/valid").contentType(MediaType.APPLICATION_JSON).content("{oops"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("The request data is not in the right format."));
    }

    @Test
    void unexpectedErrorHidesDetails() throws Exception {
        mvc.perform(get("/t/boom"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.message").value("Something went wrong. Please try again."));
    }

    @Test
    void unsafeTraceIdIsReplaced() throws Exception {
        mvc.perform(get("/t/not-found").header("X-Trace-Id", "bad id\nFAKE LOG LINE"))
                .andExpect(jsonPath("$.traceId").value(org.hamcrest.Matchers.startsWith("srv-")));
    }

    record NameBody(@NotBlank(message = "Name is required") String name) {}

    @RestController
    static class ThrowingController {

        @GetMapping("/t/not-found")
        void notFound() {
            throw new NotFoundException("Customer CUS-0099 was not found.");
        }

        @GetMapping("/t/conflict")
        void conflict() {
            throw new ConflictException("The plate WP CAB-4521 is already registered.");
        }

        @GetMapping("/t/rule")
        void rule() {
            throw new BusinessRuleException("Customers with open job cards can't be archived.");
        }

        @PostMapping("/t/valid")
        void valid(@Valid @RequestBody NameBody body) {}

        @GetMapping("/t/boom")
        void boom() {
            throw new IllegalStateException("database password is xyz"); // must never reach the client
        }
    }
}
