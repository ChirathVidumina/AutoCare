package lk.autocare.common.error;

import java.util.LinkedHashMap;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/**
 * Turns every exception thrown by a controller or service into {@link ApiErrorResponse}. Module
 * owners only throw {@link NotFoundException}, {@link ConflictException} or {@link
 * BusinessRuleException}; they never build error JSON by hand.
 *
 * <p>Errors from the security filters (not logged in, missing CSRF token) never reach a
 * controller, so {@code config.JsonSecurityHandlers} writes the same JSON for them.
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    // ----- Our own exceptions -----

    @ExceptionHandler(NotFoundException.class)
    ResponseEntity<ApiErrorResponse> notFound(NotFoundException e) {
        return build(HttpStatus.NOT_FOUND, e.getMessage(), null);
    }

    @ExceptionHandler(ConflictException.class)
    ResponseEntity<ApiErrorResponse> conflict(ConflictException e) {
        return build(HttpStatus.CONFLICT, e.getMessage(), null);
    }

    @ExceptionHandler(BusinessRuleException.class)
    ResponseEntity<ApiErrorResponse> businessRule(BusinessRuleException e) {
        return build(HttpStatus.UNPROCESSABLE_ENTITY, e.getMessage(), null);
    }

    // ----- Bad input -----

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ApiErrorResponse> invalidBody(MethodArgumentNotValidException e) {
        Map<String, String> fields = new LinkedHashMap<>();
        e.getBindingResult()
                .getFieldErrors()
                .forEach(f -> fields.putIfAbsent(f.getField(), f.getDefaultMessage()));
        return build(HttpStatus.BAD_REQUEST, "Please check the highlighted fields.", fields);
    }

    @ExceptionHandler(HandlerMethodValidationException.class)
    ResponseEntity<ApiErrorResponse> invalidParameter(HandlerMethodValidationException e) {
        return build(HttpStatus.BAD_REQUEST, "Some values in the request are not valid.", null);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<ApiErrorResponse> unreadable(HttpMessageNotReadableException e) {
        return build(HttpStatus.BAD_REQUEST, "The request data is not in the right format.", null);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    ResponseEntity<ApiErrorResponse> typeMismatch(MethodArgumentTypeMismatchException e) {
        return build(HttpStatus.BAD_REQUEST, "Invalid value for '" + e.getName() + "'.", null);
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    ResponseEntity<ApiErrorResponse> missingParameter(MissingServletRequestParameterException e) {
        return build(HttpStatus.BAD_REQUEST, "'" + e.getParameterName() + "' is required.", null);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<ApiErrorResponse> tooLarge(MaxUploadSizeExceededException e) {
        return build(HttpStatus.CONTENT_TOO_LARGE, "The file is larger than 5 MB.", null);
    }

    // ----- Wrong address or method -----

    @ExceptionHandler(NoResourceFoundException.class)
    ResponseEntity<ApiErrorResponse> noRoute(NoResourceFoundException e) {
        return build(HttpStatus.NOT_FOUND, "This address does not exist.", null);
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    ResponseEntity<ApiErrorResponse> wrongMethod(HttpRequestMethodNotSupportedException e) {
        return build(HttpStatus.METHOD_NOT_ALLOWED, "This action is not supported here.", null);
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<ApiErrorResponse> responseStatus(ResponseStatusException e) {
        HttpStatusCode code = e.getStatusCode();
        String message = e.getReason() != null ? e.getReason() : "The request could not be completed.";
        return ResponseEntity.status(code).body(ApiErrorResponse.of(code.value(), message, null));
    }

    // ----- Security (thrown inside controllers, e.g. login or @PreAuthorize) -----

    @ExceptionHandler(BadCredentialsException.class)
    ResponseEntity<ApiErrorResponse> badLogin(BadCredentialsException e) {
        return build(HttpStatus.UNAUTHORIZED, "Email or password is incorrect.", null);
    }

    @ExceptionHandler(LockedException.class)
    ResponseEntity<ApiErrorResponse> locked(LockedException e) {
        return build(HttpStatus.UNAUTHORIZED, "This account is locked. Please contact the admin.", null);
    }

    @ExceptionHandler(DisabledException.class)
    ResponseEntity<ApiErrorResponse> disabled(DisabledException e) {
        return build(HttpStatus.UNAUTHORIZED, "This account is disabled. Please contact the admin.", null);
    }

    @ExceptionHandler(AuthenticationException.class)
    ResponseEntity<ApiErrorResponse> authentication(AuthenticationException e) {
        return build(HttpStatus.UNAUTHORIZED, "Please sign in to continue.", null);
    }

    @ExceptionHandler(AccessDeniedException.class)
    ResponseEntity<ApiErrorResponse> denied(AccessDeniedException e) {
        return build(HttpStatus.FORBIDDEN, "You do not have permission to do this.", null);
    }

    // ----- Database -----

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<ApiErrorResponse> integrity(DataIntegrityViolationException e) {
        log.warn("Data integrity violation", e);
        return build(HttpStatus.CONFLICT, "This record conflicts with existing data.", null);
    }

    // ----- Anything else -----

    @ExceptionHandler(Exception.class)
    ResponseEntity<ApiErrorResponse> unexpected(Exception e) {
        log.error("Unexpected error", e); // full detail only in the log, never to the client
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong. Please try again.", null);
    }

    private static ResponseEntity<ApiErrorResponse> build(
            HttpStatus status, String message, Map<String, String> data) {
        return ResponseEntity.status(status).body(ApiErrorResponse.of(status.value(), message, data));
    }
}
