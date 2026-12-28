package lk.autocare.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lk.autocare.common.error.ApiErrorResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

/**
 * 401 and 403 from the security filters, written in the same JSON as GlobalExceptionHandler.
 * These errors happen before any controller runs, so the @RestControllerAdvice can't see them.
 *
 * <p>Spring Boot 4 uses Jackson 3: ObjectMapper is in tools.jackson.databind (not
 * com.fasterxml.jackson.databind).
 */
@Component
@RequiredArgsConstructor
public class JsonSecurityHandlers implements AuthenticationEntryPoint, AccessDeniedHandler {

    private final ObjectMapper objectMapper;

    /** Not signed in, or the session has expired. */
    @Override
    public void commence(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException authException)
            throws IOException {
        write(response, HttpStatus.UNAUTHORIZED, "Please sign in to continue.");
    }

    /** Signed in but the role is not allowed, or the CSRF token is missing or old. */
    @Override
    public void handle(
            HttpServletRequest request,
            HttpServletResponse response,
            AccessDeniedException accessDeniedException)
            throws IOException {
        String message =
                (accessDeniedException instanceof CsrfException)
                        ? "Your security token is missing or expired. Refresh the page and try again."
                        : "You do not have permission to do this.";
        write(response, HttpStatus.FORBIDDEN, message);
    }

    private void write(HttpServletResponse response, HttpStatus status, String message)
            throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(
                response.getOutputStream(), ApiErrorResponse.of(status.value(), message, null));
    }
}
