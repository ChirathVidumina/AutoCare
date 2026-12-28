import { useState } from "react";
import { Info } from "lucide-react";
import type { Customer, InviteStatus } from "../../types/operations";
import useAuth from "../../hooks/useAuth";
import { customerInviteService } from "../../services/operations/customerInviteService";
import { apiErrorMessage, apiErrorStatus, fieldError } from "../../utils/apiErrors";
import { isValidEmail } from "../../utils/validation";
import FormField from "../ui/FormField";
import Modal from "../ui/Modal";

export interface InviteToAppModalProps {
  customer: Customer;
  /** Pre-filled: the email of the last invite, else the profile's email. */
  defaultEmail: string;
  /** True when an invite was already sent: the old link will stop working. */
  resend: boolean;
  onClose: () => void;
  onSent: (status: InviteStatus) => void;
}

const baseInput =
  "w-full rounded-lg border bg-[#f5f7fb] px-3.5 py-2.5 text-sm text-[#111827] outline-none placeholder:text-slate-400 focus:bg-white focus:ring-2";

/**
 * Figma A05.04b (invite) and A05.04c (email already in use).
 * The server checks the email again; its 409 message ("This email already belongs to
 * Amila Ranathunga (CUS-0001).") is shown under the email box.
 */
export default function InviteToAppModal({
  customer,
  defaultEmail,
  resend,
  onClose,
  onSent,
}: InviteToAppModalProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [error, setError] = useState<string | null>(null);
  // The email the error is about. Send stays disabled until the email is changed.
  const [rejectedEmail, setRejectedEmail] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const { user } = useAuth();

  const normalised = email.trim().toLowerCase();
  const canSend = !sending && normalised !== "" && normalised !== rejectedEmail;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(normalised)) {
      setError("Enter a valid email address.");
      setRejectedEmail(normalised);
      return;
    }

    setSending(true);
    setError(null);
    try {
      const status = await customerInviteService.send(customer.id, normalised, user?.name);
      onSent(status);
    } catch (err) {
      const code = apiErrorStatus(err);
      const message =
        code === 400
          ? fieldError(err, "email") ?? apiErrorMessage(err)
          : apiErrorMessage(err, "Could not send the invite. Please try again.");
      setError(message);
      // 409 (email in use) and 422 (already registered): sending the same email again won't help
      if (code === 400 || code === 409 || code === 422) setRejectedEmail(normalised);
      setSending(false);
    }
  };

  return (
    <Modal
      title={resend ? "Resend the invite?" : `Invite ${customer.firstName} to the app?`}
      size="md"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#111827] hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="invite-to-app-form"
            disabled={!canSend}
            className="rounded-lg bg-[#1e3a8a] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#172e6e] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {sending ? "Sending…" : "Send invite"}
          </button>
        </>
      }
    >
      <form id="invite-to-app-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        <p className="text-sm text-[#111827]">
          We'll email {customer.firstName} {customer.lastName} ({customer.id}) a link to set a
          password. Their vehicles, job cards and invoices stay on this profile.
        </p>

        <FormField
          label="Email"
          htmlFor="invite-email"
          helper="Pre-filled from the profile. You can change it before sending."
          error={error ?? undefined}
        >
          <input
            id="invite-email"
            type="email"
            value={email}
            autoFocus
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. nuwan.c@gmail.com"
            aria-invalid={Boolean(error)}
            className={`${baseInput} ${
              error
                ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-[#1e3a8a] focus:ring-blue-100"
            }`}
          />
        </FormField>

        <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-[#1e3a8a]">
          <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>
            The link works for 48 hours. The customer stays a walk-in until they sign in for the
            first time.{resend && " The link we sent before will stop working."}
          </span>
        </div>
      </form>
    </Modal>
  );
}
