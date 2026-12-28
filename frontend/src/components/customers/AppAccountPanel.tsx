import type { InviteStatus } from "../../types/operations";
import { formatInviteDate } from "../../utils/inviteDates";

export interface AppAccountPanelProps {
  /** null while loading */
  status: InviteStatus | null;
  error: string | null;
}

/** The "App account" box under Contact Details (Figma A05.04a and A05.04d). */
export default function AppAccountPanel({ status, error }: AppAccountPanelProps) {
  let title: string;
  let titleClass = "text-[#111827]";
  let detail: string | null = null;

  if (error) {
    title = "App account status unavailable";
    detail = error;
  } else if (!status) {
    title = "Checking app account…";
  } else {
    switch (status.state) {
      case "INVITED":
        title = "Invited · waiting for first sign-in";
        titleClass = "text-amber-700";
        detail =
          `Sent to ${status.email}` +
          (status.invitedBy ? ` by ${status.invitedBy}` : "") +
          ` on ${formatInviteDate(status.sentAt)}. Link expires ${formatInviteDate(status.expiresAt)}.`;
        break;
      case "EXPIRED":
        title = "Invite expired";
        titleClass = "text-red-700";
        detail = `The link sent to ${status.email} on ${formatInviteDate(
          status.sentAt
        )} has expired. Use Resend invite to send a new one.`;
        break;
      case "ACTIVE":
        title = "Account active";
        titleClass = "text-emerald-700";
        detail = status.email ? `Signs in with ${status.email}.` : null;
        break;
      default:
        title = "No Auto Care app account yet.";
        detail = "Use Invite to app to email them a link to set a password.";
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3">
      <p className="text-xs font-medium text-[#566174]">App account</p>
      <p className={`mt-1 text-sm font-medium ${titleClass}`}>{title}</p>
      {detail && <p className="mt-1 text-xs text-[#566174]">{detail}</p>}
    </div>
  );
}
