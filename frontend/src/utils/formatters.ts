/**
 * Formatting utility functions for AutoCare application.
 * Provides consistent money, text, and identifier formatting.
 */

/**
 * Formats a numeric value into Sri Lankan Rupee currency string.
 * Example: 1500 -> "LKR 1,500.00"
 */
export function formatMoney(amount: number): string {
  return `LKR ${amount.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Alias for money formatting matching catalogue usage.
 */
export const money = formatMoney;

/**
 * Extracts initials from a user's full name.
 * Example: "John Doe" -> "JD"
 */
export function getInitials(name: string): string {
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

/**
 * Formats a full name from first and last name.
 */
export function fullName(first: string, last: string): string {
  return `${first} ${last}`.trim();
}
