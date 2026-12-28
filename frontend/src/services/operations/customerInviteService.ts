/**
 * Customer app invites (M2-15).
 * Staff side: the "Invite to app" button on a walk-in profile (signed-in admin or staff).
 * Customer side: the public set-password page the email links to.
 *
 * Today the screens use the mock (mocks/customerInviteMock.ts), like the other customer pages.
 * The real API calls are already written below (customerInviteApi).
 */

import { apiClient } from "../apiClient";
import { customerInviteMock } from "../../mocks/customerInviteMock";
import type {
  AcceptInviteResult,
  InvitePreview,
  InviteStatus,
} from "../../types/operations";

/** What the screens need. The mock and the real API both have this shape. */
export interface CustomerInviteClient {
  getStatus(customerId: string): Promise<InviteStatus>;
  /** staffName is only used by the mock; the backend reads the user from the session. */
  send(customerId: string, email: string, staffName?: string): Promise<InviteStatus>;
  check(token: string): Promise<InvitePreview>;
  accept(token: string, password: string): Promise<AcceptInviteResult>;
}

function invitePath(customerId: string): string {
  return `operations/customers/${encodeURIComponent(customerId)}/invite`;
}

/** The real calls to Spring Boot (backend part of M2-15, Sprint 2). */
export const customerInviteApi: CustomerInviteClient = {
  /** NONE, INVITED, EXPIRED or ACTIVE, for the App account box. */
  getStatus(customerId) {
    return apiClient.get<InviteStatus>(invitePath(customerId));
  },

  /** Sends the invite, or a new one if there is already one ("Resend invite"). */
  send(customerId, email) {
    return apiClient.post<InviteStatus>(invitePath(customerId), { email });
  },

  /**
   * Is the link still valid? The customer isn't signed in, so get the CSRF cookie first
   * (these are POSTs, and Spring Security needs the token like on the login page).
   */
  async check(token) {
    await apiClient.get<unknown>("auth/csrf");
    return apiClient.post<InvitePreview>("auth/invite/check", { token });
  },

  /** Sets the password. The walk-in becomes a registered customer. */
  accept(token, password) {
    return apiClient.post<AcceptInviteResult>("auth/invite/accept", { token, password });
  },
};

// Sprint 2: when the M2-15 backend is merged, change this one line to
//   export const customerInviteService: CustomerInviteClient = customerInviteApi;
export const customerInviteService: CustomerInviteClient = customerInviteMock;
