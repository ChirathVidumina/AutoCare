import { useState } from "react";
import { Info } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { staffInviteService } from "../../services/inventory/staffInviteService";
import type { InviteStatus } from "../../types/operations";
import type { StaffMember } from "../../types/staff";
import { apiErrorMessage } from "../../utils/apiErrors";
import { fullName } from "../../utils/formatters";
import FormField from "../ui/FormField";
import Modal from "../ui/Modal";
import { primaryButton, secondaryButton, staffInputClass } from "./staffStyles";

/** new: just added · invite: first link from the profile · resend · reset: has a password */
export type StaffInviteKind = "new" | "invite" | "resend" | "reset";

export interface StaffInviteModalProps {
  member: StaffMember;
  kind: StaffInviteKind;
  onClose: () => void;
  onSent: (status: InviteStatus) => void;
}

/** Emails a link to set a password. Same window as "Invite to app" for customers. */
export default function StaffInviteModal({
  member,
  kind,
  onClose,
  onSent,
}: StaffInviteModalProps) {
  const { user } = useAuth();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const reset = kind === "reset";
  const name = fullName(member.firstName, member.lastName);
  const title = {
    new: `Invite ${member.firstName} to the system?`,
    invite: `Invite ${member.firstName} to the system?`,
    resend: "Resend the invite?",
    reset: "Reset password?",
  }[kind];

  async function handleSend() {
    setSending(true);
    setError(undefined);
    try {
      onSent(await staffInviteService.send(member, user?.name));
    } catch (err) {
      setError(apiErrorMessage(err, "Could not send the link. Please try again."));
      setSending(false);
    }
  }

  return (
    <Modal
      title={title}
      size="md"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={secondaryButton}>
            {kind === "new" ? "Not Now" : "Cancel"}
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={sending}
            className={primaryButton}
          >
            {sending ? "Sending…" : reset ? "Send Link" : "Send Invite"}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <p className="text-sm text-[#111827]">
          {kind === "new" && `${name} (${member.id}) is saved. `}
          We'll email {kind === "new" ? member.firstName : `${name} (${member.id})`} a link to{" "}
          {reset ? "choose a new password" : "create their own password"}.
        </p>

        <FormField
          label="Email"
          htmlFor="staff-invite-email"
          helper="This is also the sign-in email. Change it in Contact Details."
          error={error}
        >
          <input
            id="staff-invite-email"
            type="email"
            readOnly
            value={member.email}
            className={staffInputClass(Boolean(error))}
          />
        </FormField>

        <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-[#1e3a8a]">
          <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>
            The link works for 48 hours.{" "}
            {reset
              ? "The current password keeps working until a new one is saved."
              : `${member.firstName} can't sign in until the password is created.`}
            {kind === "resend" && " The link we sent before will stop working."}
          </span>
        </div>
      </div>
    </Modal>
  );
}
