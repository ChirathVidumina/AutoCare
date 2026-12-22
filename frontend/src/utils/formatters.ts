/**
 * Formatting utility functions for AutoCare application.
 * Provides consistent money, date, phone, and text formatting.
 */

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/**
 * Formats a numeric value into Sri Lankan Rupee currency string.
 * Example: 56168 -> "LKR 56,168.00"
 */
export function formatLKR(amount: number): string {
  return `LKR ${amount.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Existing aliases kept for catalogue and other modules. */
export const formatMoney = formatLKR;
export const money = formatLKR;

/**
 * Formats an ISO date or date-time string as "18 Dec 2026".
 */
export function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const datePart = iso.split("T")[0];
  const [y, m, d] = datePart.split("-").map(Number);
  if (!y || !m || !d || m < 1 || m > 12) return iso;
  return `${String(d).padStart(2, "0")} ${MONTHS[m - 1]} ${y}`;
}

/**
 * Formats an ISO date-time string as "18 Dec 2026, 09:30".
 */
export function formatDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const dateStr = formatDate(iso);
  const timePart = iso.split("T")[1];
  if (!timePart) return dateStr;
  const [hh, mm] = timePart.split(":");
  if (!hh || !mm) return dateStr;
  return `${dateStr}, ${hh.padStart(2, "0")}:${mm.padStart(2, "0")}`;
}

/**
 * Formats a Sri Lankan mobile number as "+94 77 123 4567".
 */
export function formatPhone(phone?: string | null): string {
  if (!phone) return "—";
  const digits = phone.replace(/[^\d]/g, "");
  let local: string;

  if (digits.startsWith("94") && digits.length === 11) {
    local = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length === 10) {
    local = digits.slice(1);
  } else if (digits.length === 9) {
    local = digits;
  } else {
    return phone.trim();
  }

  return `+94 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 9)}`;
}

/**
 * Extracts two-letter initials from a full name.
 * Example: "Amila Ranathunga" -> "AR"
 */
export function initials(name: string): string {
  if (!name) return "";
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Existing alias kept for other modules. */
export const getInitials = initials;

/**
 * Formats a full name from first and last name.
 */
export function fullName(first: string, last: string): string {
  return `${first} ${last}`.trim();
}