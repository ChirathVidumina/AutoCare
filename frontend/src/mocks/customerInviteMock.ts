/**
 * TEMPORARY mock of the M2-15 invite API, so the screens work before the backend exists.
 * It behaves like the real API: same answers, same error messages, same HTTP status codes.
 *
 * Invites are kept in localStorage, so the set-password link also works in another tab.
 * The "email" is written to the browser console (F12 → Console) instead of being sent.
 * To start the demo again: localStorage.removeItem("autocare.mock.invites") in the console.
 *
 * Sprint 2: when the M2-15 backend is merged, switch customerInviteService.ts to the real API
 * and delete this file.
 */

import type {
  AcceptInviteResult,
  InvitePreview,
  InviteStatus,
} from "../types/operations";
import { customers, getCustomerById, updateCustomer } from "./customersData";

interface MockInvite {
  customerId: string;
  email: string;
  token: string; // the real backend keeps only a hash of it
  status: "PENDING" | "ACCEPTED" | "CANCELLED";
  sentAt: string;
  expiresAt: string;
  invitedBy: string;
}

const STORAGE_KEY = "autocare.mock.invites";
const VALID_HOURS = 48;
const BAD_LINK =
  "This link is not valid or was already used. Ask the service centre to send a new one.";

// ----- storage -----

function load(): MockInvite[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as MockInvite[];
  } catch {
    return [];
  }
}

function save(invites: MockInvite[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invites));
  } catch {
    // Private mode or storage full: the mock then only works in this tab
  }
}

// ----- helpers -----

/** The same error shape apiClient throws for a real server error. */
function apiError(status: number, message: string, fields?: Record<string, string>) {
  return { status, message, data: { status, message, data: fields ?? null } };
}

function wait(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function label(customerId: string): string {
  const c = getCustomerById(customerId);
  return c ? `${c.firstName} ${c.lastName} (${c.id})` : customerId;
}

function isExpired(invite: MockInvite): boolean {
  return Date.now() >= new Date(invite.expiresAt).getTime();
}

function toStatus(invite: MockInvite): InviteStatus {
  return {
    state: isExpired(invite) ? "EXPIRED" : "INVITED",
    email: invite.email,
    sentAt: invite.sentAt,
    expiresAt: invite.expiresAt,
    invitedBy: invite.invitedBy,
  };
}

function openInvite(token: string): MockInvite {
  const invite = load().find((i) => i.token === token.trim() && i.status === "PENDING");
  if (!invite) throw apiError(404, BAD_LINK);
  if (isExpired(invite)) {
    throw apiError(422, "This link has expired. Ask the service centre to send a new one.");
  }
  return invite;
}

/**
 * The mock customer list is rebuilt on every page load. Re-apply accepted invites, so a customer
 * who set a password (maybe in another tab) shows as Registered after a refresh, as with the
 * real backend.
 */
function applyAcceptedInvites(): void {
  for (const invite of load()) {
    if (invite.status !== "ACCEPTED") continue;
    const customer = getCustomerById(invite.customerId);
    if (customer && customer.type !== "Registered") {
      updateCustomer({ ...customer, type: "Registered", accountActive: true, email: invite.email });
    }
  }
}
applyAcceptedInvites();

// ----- the API -----

export const customerInviteMock = {
  async getStatus(customerId: string): Promise<InviteStatus> {
    await wait(150);
    const customer = getCustomerById(customerId);
    if (!customer) throw apiError(404, `Customer ${customerId} was not found.`);

    const invites = load().filter((i) => i.customerId === customerId);
    const accepted = invites.find((i) => i.status === "ACCEPTED");
    if (customer.type === "Registered" || accepted) {
      return {
        state: "ACTIVE",
        email: accepted?.email ?? customer.email ?? null,
        sentAt: null,
        expiresAt: null,
        invitedBy: null,
      };
    }
    const pending = invites.find((i) => i.status === "PENDING");
    return pending
      ? toStatus(pending)
      : { state: "NONE", email: null, sentAt: null, expiresAt: null, invitedBy: null };
  },

  /** staffName stands in for the signed-in user the real backend reads from the session. */
  async send(customerId: string, rawEmail: string, staffName?: string): Promise<InviteStatus> {
    await wait();
    const customer = getCustomerById(customerId);
    if (!customer) throw apiError(404, `Customer ${customerId} was not found.`);
    if (customer.type === "Registered") {
      throw apiError(422, `${label(customerId)} already has an Auto Care app account.`);
    }

    const email = rawEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw apiError(400, "Please check the highlighted fields.", {
        email: "Enter a valid email address.",
      });
    }

    let invites = load();

    // Email belongs to a customer who already has an app account
    const owner = customers.find(
      (c) => c.id !== customerId && c.type === "Registered" && c.email?.toLowerCase() === email
    );
    const acceptedOwner = invites.find(
      (i) => i.customerId !== customerId && i.status === "ACCEPTED" && i.email === email
    );
    if (owner || acceptedOwner) {
      const id = owner?.id ?? acceptedOwner!.customerId;
      throw apiError(409, `This email already belongs to ${label(id)}.`);
    }

    // Email waiting in another customer's open invite
    const other = invites.find(
      (i) =>
        i.customerId !== customerId && i.status === "PENDING" && i.email === email && !isExpired(i)
    );
    if (other) {
      throw apiError(409, `This email has already been invited for ${label(other.customerId)}.`);
    }

    // Resend: the old link stops working
    invites = invites.map((i) =>
      i.customerId === customerId && i.status === "PENDING" ? { ...i, status: "CANCELLED" } : i
    );

    const now = new Date();
    const invite: MockInvite = {
      customerId,
      email,
      token: newToken(),
      status: "PENDING",
      sentAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + VALID_HOURS * 3600 * 1000).toISOString(),
      invitedBy: staffName ?? "Staff",
    };
    save([...invites, invite]);

    // The walk-in profile shows the address the invite went to
    updateCustomer({ ...customer, email });

    const link = `${window.location.origin}/set-password?token=${invite.token}`;
    console.info(
      `%c[Mock invite email] To: ${email}\nHi ${customer.firstName}, set your password: ${link}`,
      "color:#1e3a8a;font-weight:600"
    );
    return toStatus(invite);
  },

  async check(token: string): Promise<InvitePreview> {
    await wait(200);
    const invite = openInvite(token);
    const customer = getCustomerById(invite.customerId);
    return {
      firstName: customer?.firstName ?? "there",
      email: invite.email,
      expiresAt: invite.expiresAt,
    };
  },

  async accept(token: string, password: string): Promise<AcceptInviteResult> {
    await wait();
    // Same rule and messages as the backend's AcceptInviteRequest
    let problem: string | null = null;
    if (password.length < 8 || password.length > 72) problem = "Use 8 to 72 characters.";
    else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      problem = "Use at least one letter and one number.";
    }
    if (problem) throw apiError(400, "Please check the highlighted fields.", { password: problem });

    const invite = openInvite(token);
    save(
      load().map((i) => (i.token === invite.token ? { ...i, status: "ACCEPTED" as const } : i))
    );

    // Same tab only: the in-memory mock customer becomes registered
    const customer = getCustomerById(invite.customerId);
    if (customer) {
      updateCustomer({ ...customer, type: "Registered", accountActive: true, email: invite.email });
    }

    return {
      email: invite.email,
      message: `Your Auto Care account is ready. Sign in with ${invite.email}.`,
    };
  },
};
