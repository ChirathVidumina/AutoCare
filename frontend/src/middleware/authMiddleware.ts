/**
 * Application Authorization & Route Access Middleware.
 * Provides helper functions for client-side permission checks.
 */

export type UserRole = "ADMIN" | "STAFF" | "CUSTOMER" | null;

export interface RoutePermission {
  allowedRoles: UserRole[];
}

/**
 * Checks whether the current user's role is permitted for a specific route or action.
 */
export function hasPermission(
  userRole: UserRole,
  allowedRoles: UserRole[]
): boolean {
  if (!userRole) return false;
  return allowedRoles.includes(userRole);
}

/**
 * Validates whether an authenticated session exists.
 */
export function isAuthenticated(userRole: UserRole): boolean {
  return userRole !== null;
}
