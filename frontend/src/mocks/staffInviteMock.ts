/**
 * TEMPORARY mock of the staff invite API. Works like mocks/customerInviteMock.ts (M2-15):
 * invites are kept in localStorage, so the link also opens in another tab, and the "email" is
 * written to the browser console (F12 → Console) instead of being sent.
 * To start again: localStorage.removeItem("autocare.mock.staffInvites") in the console.
 */
import type { AcceptInviteResult, InvitePreview, InviteStatus } from "../types/operations";
import type { StaffMember } from "../types/staff";
import { fullName } from "../utils/formatters";

interface MockStaffInvite {
  staffId: string;
  firstName: string;
  email: string;
  token: string; // the real backend keeps only a hash of it
  status: "PENDING" | "ACCEPTED";
  sentAt: string;
  expiresAt: string;
  invitedBy: string;
}

const STORAGE_KEY = "autocare.mock.staffInvites";
const VALID_HOURS = 48;

function load(): MockStaffInvite[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as MockStaffInvite[];
  } catch {
    return [];
  }
}

function save(invites: MockStaffInvite[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invites));
  } catch {
    // Private mode or storage full: the link then can't be opened
  }
}

/** The same error shape apiClient throws for a real server error. */
function apiError(status: number, message: string, fields?: Record<string, string>) {
  return { status, message, data: { status, message, data: fields ?? null } };
}

function wait(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function isExpired(invite: MockStaffInvite): boolean {
  return Date.now() >= new Date(invite.expiresAt).getTime();
}

function belongsTo(invite: MockStaffInvite, member: StaffMember): boolean {
  // The email too: new mock staff are gone after a refresh and their ID is used again
  return invite.staffId === member.id && invite.email === member.email.toLowerCase();
}

function openInvite(token: string): MockStaffInvite {
  const invite = load().find((i) => i.token === token && i.status === "PENDING");
  if (!invite) {
    throw apiError(
      404,
      "This link is not valid or was already used. Ask your administrator to send a new one."
    );
  }
  if (isExpired(invite)) {
    throw apiError(422, "This link has expired. Ask your administrator to send a new one.");
  }
  return invite;
}

function statusOf(member: StaffMember): InviteStatus {
  const own = load().filter((invite) => belongsTo(invite, member));
  const pending = own.find((invite) => invite.status === "PENDING");
  const hasPassword =
    Boolean(member.lastLoginAt) || own.some((invite) => invite.status === "ACCEPTED");

  let state: InviteStatus["state"] = "NONE";
  if (hasPassword) state = "ACTIVE";
  else if (pending) state = isExpired(pending) ? "EXPIRED" : "INVITED";

  // For an active account, the dates belong to an open "reset password" link
  const link = pending && !(hasPassword && isExpired(pending)) ? pending : undefined;
  return {
    state,
    email: member.email,
    sentAt: link?.sentAt ?? null,
    expiresAt: link?.expiresAt ?? null,
    invitedBy: link?.invitedBy ?? null,
  };
}

export const staffInviteMock = {
  async getStatus(member: StaffMember): Promise<InviteStatus> {
    await wait(150);
    return statusOf(member);
  },

  async send(member: StaffMember, sentBy?: string): Promise<InviteStatus> {
    await wait();
    const name = fullName(member.firstName, member.lastName);
    if (member.status !== "active") {
      throw apiError(422, `${name}'s account is inactive. Make it active before sending a link.`);
    }

    const now = new Date();
    const invite: MockStaffInvite = {
      staffId: member.id,
      firstName: member.firstName,
      email: member.email.toLowerCase(),
      token: newToken(),
      status: "PENDING",
      sentAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + VALID_HOURS * 3600 * 1000).toISOString(),
      invitedBy: sentBy ?? "Admin",
    };
    // A new link replaces the old one
    const others = load().filter((i) => i.staffId !== member.id || i.status !== "PENDING");
    save([...others, invite]);

    const link = `${window.location.origin}/set-password?for=staff&token=${invite.token}`;
    console.info(
      `%c[Mock staff email] To: ${invite.email}\nHi ${member.firstName}, set your password: ${link}`,
      "color:#1e3a8a;font-weight:600"
    );
    return statusOf(member);
  },

  async check(token: string): Promise<InvitePreview> {
    await wait(200);
    const { firstName, email, expiresAt } = openInvite(token);
    return { firstName, email, expiresAt };
  },

  /** The password itself is never stored here. */
  async accept(token: string, password: string): Promise<AcceptInviteResult> {
    await wait();
    if (password.length < 8 || password.length > 72) {
      throw apiError(400, "Please check the highlighted fields.", {
        password: "Use 8 to 72 characters.",
      });
    }
    const invite = openInvite(token);
    save(load().map((i) => (i.token === token ? { ...i, status: "ACCEPTED" as const } : i)));
    return {
      email: invite.email,
      message: `Your password is saved. Sign in with ${invite.email}.`,
    };
  },
};
