import type { AuditInfo } from "./operations";

/**
 * Staff Types for AutoCare (M5 Module)
 * Staff members, system roles and permissions.
 */

export type StaffStatus = "active" | "inactive";

export const GENDERS = ["Male", "Female", "Other"] as const;
export type Gender = (typeof GENDERS)[number];

/**
 * What the person may do in the system. The job title is separate, and so is the
 * login type (ADMIN / STAFF / CUSTOMER) in types/authentication.ts.
 * Mechanics are not staff: they don't log in.
 */
export const SYSTEM_ROLES = [
  "Administrator",
  "Service Manager",
  "Service Advisor",
  "Cashier",
  "Store Keeper",
  "Customer Support Officer",
] as const;
export type SystemRole = (typeof SYSTEM_ROLES)[number];

export interface StaffMember {
  id: string; // "STF-001"
  firstName: string;
  lastName: string;
  dateOfBirth?: string; // "YYYY-MM-DD"
  gender?: Gender;
  email: string;
  phone: string; // "+94771112233"
  address?: string;
  jobTitle: string;
  joinedDate: string; // "YYYY-MM-DD"
  systemRole: SystemRole;
  status: StaffStatus;
  lastLoginAt?: string; // local ISO date-time; missing = never signed in
  avatarUrl?: string;
  jobCardCount: number;
  customerCount: number;
  archived?: boolean;
  audit: AuditInfo;
}

/** The fields an administrator can fill in on the add and edit pages. */
export type StaffFormData = Omit<
  StaffMember,
  "id" | "lastLoginAt" | "jobCardCount" | "customerCount" | "archived" | "audit"
>;

export const PERMISSIONS = [
  { id: "STAFF_SETTINGS_MANAGE", label: "Manage staff, roles and settings" },
  { id: "JOBCARD_ASSIGN_MECHANIC", label: "Assign mechanic to job cards" },
  { id: "LIVE_ASSIST_ASSIGN_MECHANIC", label: "Assign mechanic in Live Assist" },
  { id: "JOBCARD_COMPLETE", label: "Complete and close job cards" },
  { id: "BOOKING_MANAGE", label: "Manage bookings" },
  { id: "CATALOGUE_MANAGE", label: "Manage categories, services and packages" },
  { id: "CUSTOM_PACKAGE_PRICE", label: "Price custom packages" },
  { id: "INVOICE_MANAGE", label: "Invoices and payments" },
  { id: "INVENTORY_MANAGE", label: "Inventory and stock" },
  { id: "PACKAGE_SELL", label: "Sell packages" },
  { id: "SUPPORT_MANAGE", label: "Support tickets and Live Assist" },
  { id: "REVIEW_MODERATE", label: "Hide reviews" },
] as const;
export type PermissionId = (typeof PERMISSIONS)[number]["id"];

export interface RoleDefinition {
  name: SystemRole;
  description: string;
  permissions: PermissionId[];
}
