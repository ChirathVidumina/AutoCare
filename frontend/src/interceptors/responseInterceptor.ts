/**
 * HTTP Response Interceptor for AutoCare.
 * Centralizes standard response processing, error normalization, and status code handling.
 */

/** Fired on window when any API call (except /auth/...) gets 401. */
export const AUTH_UNAUTHORIZED_EVENT = "auth:unauthorized";

export interface ApiError {
  status: number;
  message: string;
  data?: unknown;
}

/**
 * Handles incoming fetch Response objects, parsing JSON and catching HTTP errors.
 */
export async function responseInterceptor<T>(response: Response): Promise<T> {
  // Successful response range: 200 - 299
  if (response.ok) {
    // 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return (await response.json()) as T;
    }

    return (await response.text()) as unknown as T;
  }

  // Handle specific HTTP status codes
  let errorMessage = `HTTP Error ${response.status}: ${response.statusText}`;
  let errorData: unknown = null;

  try {
    const errorJson = await response.json();
    errorData = errorJson;
    if (errorJson && typeof errorJson === "object" && "message" in errorJson) {
      errorMessage = String((errorJson as { message: unknown }).message);
    }
  } catch {
    // Response was not JSON
  }

  switch (response.status) {
    case 401:
      // Unauthorized: Session expired or invalid
      console.warn("[HTTP 401] Unauthorized: Session expired or login required.");
      // Session expired: tell AuthContext to sign the user out and show the login page.
      // Not for /auth/ calls: a failed login and the first /auth/me check handle 401 themselves.
      if (!response.url.includes("/auth/")) {
        window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
      }
      break;
    case 403:
      // Forbidden: Role lacks permission
      console.warn("[HTTP 403] Forbidden: Access denied for current user role.");
      break;
    case 404:
      console.warn(`[HTTP 404] Resource not found: ${response.url}`);
      break;
    case 500:
    case 502:
    case 503:
      console.error(`[HTTP ${response.status}] Server error: ${errorMessage}`);
      break;
    default:
      console.warn(`[HTTP ${response.status}] Request failed: ${errorMessage}`);
  }

  const apiError: ApiError = {
    status: response.status,
    message: errorMessage,
    data: errorData,
  };

  throw apiError;
}
