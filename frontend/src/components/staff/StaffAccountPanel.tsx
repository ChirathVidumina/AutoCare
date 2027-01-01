import { useEffect, useState } from "react";
import { MailPlus, RotateCcwKey } from "lucide-react";
import { staffInviteService } from "../../services/inventory/staffInviteService";
import type { InviteStatus } from "../../types/operations";
import type { StaffMember } from "../../types/staff";
import { apiErrorMessage } from "../../utils/apiErrors";
import { formatInviteDate, formatInviteDateTime } from "../../utils/inviteDates";
import Toast from "../ui/Toast";
import StaffInviteModal from "./StaffInviteModal";
import { secondaryButton } from "./staffStyles";

/** Sign-in state of one staff member, with the button that sends a password link. */
export default function StaffAccountPanel({ member }: { member: StaffMember }) {
  const [status, setStatus] = useState<InviteStatus | null>(null);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [sentTo, setSentTo] = useState("");

  // Loads again after an edit, because a new email needs a new link
  useEffect(() => {
    let cancelled = false;
    staffInviteService
      .getStatus(member)
      .then((loaded) => {
        if (!cancelled) setStatus(loaded);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(apiErrorMessage(err, "Couldn't load the account status."));
      });
    return () => {
      cancelled = true;
    };
  }, [member]);

  const active = status?.state === "ACTIVE";
  const { title, titleClass, detail } = describe(status, error);

  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3.5">
      <div>
        <p className="text-xs font-medium text-[#566174]">Sign-in account</p>
        <p className={`mt-1 text-sm font-semibold ${titleClass}`}>{title}</p>
        {detail && <p className="mt-0.5 text-xs text-[#566174]">{detail}</p>}
      </div>
      {status && (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className={
            active
              ? "inline-flex items-center gap-3 rounded-xl border border-[#e52d2d] bg-[#fdf0f0] px-8 py-3.5 text-sm font-semibold text-[#c62828] hover:bg-[#fde2e2]"
              : secondaryButton
          }
        >
          {active ? (
            <RotateCcwKey size={18} aria-hidden="true" />
          ) : (
            <MailPlus size={18} aria-hidden="true" />
          )}
          {active ? "Reset Password" : status.state === "NONE" ? "Send Invite" : "Resend Invite"}
        </button>
      )}

      {modalOpen && status && (
        <StaffInviteModal
          member={member}
          kind={active ? "reset" : status.state === "NONE" ? "invite" : "resend"}
          onClose={() => setModalOpen(false)}
          onSent={(sent) => {
            setStatus(sent);
            setModalOpen(false);
            setSentTo(member.email);
          }}
        />
      )}
      {sentTo && (
        <Toast
          title={active ? "Password link sent" : "Invite sent"}
          detail={`${sentTo} has 48 hours to open the link.`}
          onClose={() => setSentTo("")}
        />
      )}
    </div>
  );
}

function describe(status: InviteStatus | null, error: string) {
  if (error) {
    return { title: "Account status unavailable", titleClass: "text-red-700", detail: error };
  }
  switch (status?.state) {
    case undefined:
      return { title: "Checking account…", titleClass: "text-[#111827]", detail: "" };
    case "ACTIVE":
      return {
        title: "Password created",
        titleClass: "text-emerald-700",
        detail: status?.sentAt
          ? `Reset link sent to ${status.email}. It works until ${formatInviteDateTime(status.expiresAt)}.`
          : `Signs in with ${status?.email}.`,
      };
    case "INVITED":
      return {
        title: "Invited · password not created yet",
        titleClass: "text-amber-700",
        detail: `Sent to ${status?.email} by ${status?.invitedBy} on ${formatInviteDate(
          status?.sentAt
        )}. The link works until ${formatInviteDateTime(status?.expiresAt)}.`,
      };
    case "EXPIRED":
      return {
        title: "Invite expired",
        titleClass: "text-red-700",
        detail: `The link sent to ${status?.email} on ${formatInviteDate(status?.sentAt)} no longer works.`,
      };
    default:
      return {
        title: "No invite sent yet",
        titleClass: "text-[#111827]",
        detail: "Send an invite so this person can create a password and sign in.",
      };
  }
}
