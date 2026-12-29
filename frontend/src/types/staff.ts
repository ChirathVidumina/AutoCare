/**
 * Staff Types for AutoCare (M5 Module)
 * Staff members, departments, and roles.
 */

export type StaffStatus = "active" | "inactive";

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  jobRole: string;
  department: string;
  systemRole: string;
  phone: string;
  joinedDate: string; // "YYYY-MM-DD"
  status: StaffStatus;
  lastLogin: string;
  avatarUrl?: string;
}

/** Formats "2020-02-10" to "2020.02.10" as expected in the Staff UI */
export function formatJoinedDate(iso: string): string {
  if (!iso) return "—";
  return iso.split("-").join(".");
}

/** Extracts two-letter initials from name */
export function getInitials(name: string): string {
  return (name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/** Checks if staff member joined in the current calendar month */
export function isJoinedThisMonth(iso: string, now: Date = new Date()): boolean {
  if (!iso) return false;
  const [year, month] = iso.split("-").map(Number);
  return year === now.getFullYear() && month === now.getMonth() + 1;
}
