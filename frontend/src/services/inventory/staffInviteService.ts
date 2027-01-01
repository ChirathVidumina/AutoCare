/**
 * Links that let staff choose their own password: the first invite and "Reset Password".
 * The admin never sees or types a password.
 *
 * The screens use the mock until the backend has staff invites. Then replace the export below
 * with apiClient calls, like customerInviteApi in services/operations/customerInviteService.ts.
 */
import { staffInviteMock } from "../../mocks/staffInviteMock";
import type { AcceptInviteResult, InvitePreview, InviteStatus } from "../../types/operations";
import type { StaffMember } from "../../types/staff";

export interface StaffInviteClient {
  getStatus(member: StaffMember): Promise<InviteStatus>;
  /** sentBy is only used by the mock; the backend reads the user from the session. */
  send(member: StaffMember, sentBy?: string): Promise<InviteStatus>;
  check(token: string): Promise<InvitePreview>;
  accept(token: string, password: string): Promise<AcceptInviteResult>;
}

export const staffInviteService: StaffInviteClient = staffInviteMock;
