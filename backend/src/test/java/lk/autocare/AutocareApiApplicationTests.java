package lk.autocare;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

/** Starts the whole app: Flyway runs every migration and Hibernate validates every entity. */
@SpringBootTest
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
class AutocareApiApplicationTests {

    @Test
    void contextLoads() {}
}
