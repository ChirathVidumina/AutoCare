package lk.autocare.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Swagger UI at http://localhost:8080/swagger-ui.html */
@Configuration
public class OpenApiConfig {

    @Bean
    OpenAPI autoCareOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Auto Care API")
                        .version("1.0")
                        .description(
                                "Admin panel API for the Auto Care vehicle service centre."
                                        + " Sign in with POST /api/auth/login first;"
                                        + " the session cookie is then sent automatically."));
    }
}
