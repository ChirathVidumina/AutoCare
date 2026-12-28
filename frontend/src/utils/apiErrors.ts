/**
 * Reading errors from apiClient. The backend always answers with
 * { status, message, data, traceId, timestamp } (ApiErrorResponse);
 * for 400 validation errors, data holds field -> message.
 */

interface ApiErrorLike {
  status?: number;
  message?: string;
  data?: { data?: Record<string, string> | null } | null;
}

/** The server's message, or a friendly fallback. status 0 means the server can't be reached. */
export function apiErrorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  const e = err as ApiErrorLike;
  if (e?.status === 0) {
    return "Can't reach the server. Please check that the backend is running.";
  }
  return e?.message || fallback;
}

/** HTTP status of the failed call (0 = network error, undefined = not an API error). */
export function apiErrorStatus(err: unknown): number | undefined {
  return (err as ApiErrorLike)?.status;
}

/** The message for one field from a 400 response, e.g. fieldError(err, "email"). */
export function fieldError(err: unknown, field: string): string | undefined {
  return (err as ApiErrorLike)?.data?.data?.[field] ?? undefined;
}
