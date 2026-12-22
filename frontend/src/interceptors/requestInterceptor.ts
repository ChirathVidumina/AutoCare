/**
 * HTTP Request Interceptor for AutoCare.
 * Centralizes request header injection, session credentials, and tracing.
 */

export interface RequestInterceptorContext {
  url: string;
  init: RequestInit;
}

/**
 * Applies global headers, session-cookie settings, and trace IDs to outgoing requests.
 */
export function requestInterceptor(
  url: string,
  init: RequestInit = {}
): RequestInterceptorContext {
  const headers = new Headers(init.headers || {});

  // Set default JSON Content-Type and Accept if not provided
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  // Set Content-Type for mutation methods if body is present
  const method = (init.method || "GET").toUpperCase();
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method) && init.body && !(init.body instanceof FormData)) {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
  }

  // Attach Trace ID for backend distributed tracing
  if (!headers.has("X-Trace-Id")) {
    const traceId = `tr-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`;
    headers.set("X-Trace-Id", traceId);
  }

  return {
    url,
    init: {
      ...init,
      headers,
      // Ensure HTTP-only session cookies are sent with requests to Spring Boot
      credentials: init.credentials || "include",
    },
  };
}
