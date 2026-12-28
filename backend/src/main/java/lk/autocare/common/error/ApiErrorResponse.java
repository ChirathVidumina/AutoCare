package lk.autocare.common.error;

import java.time.Instant;
import java.util.Map;
import org.slf4j.MDC;

/**
 * The one error format for the whole API. The React app shows {@code message} to the user and
 * reads field errors from {@code data} (in the frontend: {@code err.data.data.email}).
 *
 * @param status HTTP status, repeated in the body for easy logging
 * @param message user-friendly text, safe to show on screen
 * @param data field name to message for validation errors, otherwise null
 * @param traceId the request's trace ID, so the team can find it in the server log
 * @param timestamp when the error happened (UTC)
 */
public record ApiErrorResponse(
        int status, String message, Map<String, String> data, String traceId, Instant timestamp) {

    public static ApiErrorResponse of(int status, String message, Map<String, String> data) {
        return new ApiErrorResponse(status, message, data, MDC.get("traceId"), Instant.now());
    }
}
