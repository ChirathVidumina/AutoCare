package lk.autocare.common.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;
import java.util.regex.Pattern;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Gives every request a trace ID. The React app sends one in X-Trace-Id (format
 * "tr-m4x2k1-8f3a9c"); if it is missing or looks unsafe, the server makes its own. The ID goes
 * into every log line ([%X{traceId}] in application.yml), into every error JSON and back in the
 * response header, so one failed request can be found in the browser and in the server log.
 *
 * <p>Runs before Spring Security (HIGHEST_PRECEDENCE), so 401 and 403 responses have it too.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class TraceIdFilter extends OncePerRequestFilter {

    public static final String HEADER = "X-Trace-Id";
    public static final String MDC_KEY = "traceId";

    /** Letters, digits and dashes only, so nobody can inject fake lines into our logs. */
    private static final Pattern SAFE = Pattern.compile("[A-Za-z0-9-]{1,64}");

    @Override
    protected void doFilterInternal(
            HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String incoming = request.getHeader(HEADER);
        String traceId =
                (incoming != null && SAFE.matcher(incoming).matches())
                        ? incoming
                        : "srv-" + UUID.randomUUID();
        MDC.put(MDC_KEY, traceId);
        response.setHeader(HEADER, traceId);
        try {
            chain.doFilter(request, response);
        } finally {
            MDC.remove(MDC_KEY);
        }
    }
}
