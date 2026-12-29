import type {
  PermissionId,
  RoleDefinition,
  StaffFormData,
  StaffMember,
  SystemRole,
} from "../types/staff";
import { toISODateString } from "../utils/date";
import { mockRoles, mockStaff } from "./staffMockData";

/**
 * In-memory staff and roles shared by the staff pages until the API is ready.
 * Replace these functions with service calls when the backend lands.
 */

const MOCK_LOGGED_IN_STAFF = "Kasun Perera";

export interface StaffSnapshot {
  /** Every member, archived ones included. */
  staff: StaffMember[];
  roles: RoleDefinition[];
}

let snapshot: StaffSnapshot = { staff: mockStaff, roles: mockRoles };

const listeners = new Set<() => void>();

function update(next: Partial<StaffSnapshot>) {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((listener) => listener());
}

export function subscribeToStaff(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getStaffSnapshot(): StaffSnapshot {
  return snapshot;
}

function nowIso(): string {
  const now = new Date();
  return `${toISODateString(now)}T${now.toTimeString().slice(0, 8)}`;
}

function replaceMember(id: string, change: Partial<StaffMember>) {
  update({
    staff: snapshot.staff.map((member) =>
      member.id === id
        ? {
            ...member,
            ...change,
            audit: {
              ...member.audit,
              updatedBy: MOCK_LOGGED_IN_STAFF,
              updatedAt: nowIso(),
            },
          }
        : member
    ),
  });
}

/** The new person has no password yet: an invite link lets them create one. */
export function addStaffMember(data: StaffFormData): StaffMember {
  const highest = Math.max(
    0,
    ...snapshot.staff.map((member) => Number(member.id.replace("STF-", "")) || 0)
  );
  const member: StaffMember = {
    ...data,
    id: `STF-${String(highest + 1).padStart(3, "0")}`,
    jobCardCount: 0,
    customerCount: 0,
    audit: { createdBy: MOCK_LOGGED_IN_STAFF, createdAt: nowIso() },
  };
  update({ staff: [...snapshot.staff, member] });
  return member;
}

export function updateStaffMember(id: string, data: StaffFormData): void {
  replaceMember(id, data);
}

/** Hides the member from lists and closes the account. */
export function archiveStaffMember(id: string): void {
  replaceMember(id, { archived: true, status: "inactive" });
}

export function updateRolePermissions(
  name: SystemRole,
  permissions: PermissionId[]
): void {
  update({
    roles: snapshot.roles.map((role) =>
      role.name === name ? { ...role, permissions } : role
    ),
  });
}
