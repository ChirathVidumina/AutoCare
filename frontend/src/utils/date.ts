/**
 * Date utility functions for AutoCare application.
 * Provides consistent formatting across all modules.
 */

/**
 * Formats an ISO date string (YYYY-MM-DD or full ISO) to a human-readable string.
 * Example: '2025-01-15' -> 'Jan 15, 2025'
 */
export function formatDate(isoDate: string | undefined | null): string {
  if (!isoDate) return "—";
  const parts = isoDate.split("T")[0].split("-");
  if (parts.length < 3) return isoDate;
  const [year, month, day] = parts.map(Number);
  if (isNaN(year) || isNaN(month) || isNaN(day)) return isoDate;

  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Formats a joined date timestamp to readable format.
 */
export function formatJoinedDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Checks whether the given ISO date string is within the current calendar month.
 */
export function isJoinedThisMonth(isoDate: string): boolean {
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return false;
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  );
}

/**
 * Converts a Date object to YYYY-MM-DD ISO string format.
 */
export function toISODateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
