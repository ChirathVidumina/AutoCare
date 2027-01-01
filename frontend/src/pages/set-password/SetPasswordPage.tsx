import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Eye, EyeOff, Link2Off } from "lucide-react";
import { ROUTES } from "../../constants/routes";
import { staffInviteService } from "../../services/inventory/staffInviteService";
import { customerInviteService } from "../../services/operations/customerInviteService";
import type { AcceptInviteResult, InvitePreview } from "../../types/operations";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { apiErrorMessage, apiErrorStatus, fieldError } from "../../utils/apiErrors";
import { formatInviteDateTime } from "../../utils/inviteDates";
import FormField from "../../components/ui/FormField";

type PageState =
  | { kind: "checking" }
  | { kind: "ready"; preview: InvitePreview }
  | { kind: "invalid"; message: string }
  | { kind: "done"; result: AcceptInviteResult };

const inputClass =
  "w-full rounded-lg border bg-[#f5f7fb] px-3.5 py-2.5 pr-10 text-sm text-[#111827] outline-none focus:bg-white focus:ring-2";

function passwordProblem(password: string): string | null {
  if (password.length < 8 || password.length > 72) return "Use 8 to 72 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Use at least one letter and one number.";
  }
  return null;
}

/**
 * Public page the invite email links to: /set-password?token=... (M2-15).
 * The customer chooses a password; the backend turns the walk-in into a registered customer.
 * Staff links have "for=staff" and end at the admin sign-in page.
 */
export default function SetPasswordPage() {
  useDocumentTitle("Set your password");
  const [params] = useSearchParams();
  const token = params.get("token")?.trim() ?? "";
  const forStaff = params.get("for") === "staff";
  const inviteService = forStaff ? staffInviteService : customerInviteService;

  const [page, setPage] = useState<PageState>(() =>
    token
      ? { kind: "checking" }
      : { kind: "invalid", message: "This link is missing its code. Please open the link from the email again." }
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);

  // Check the link once when the page opens
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    inviteService
      .check(token)
      .then((preview) => {
        if (!cancelled) setPage({ kind: "ready", preview });
      })
      .catch((err: unknown) => {
        if (!cancelled) setPage({ kind: "invalid", message: apiErrorMessage(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [token, inviteService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = passwordProblem(password);
    const mismatch = confirm !== password ? "The passwords don't match." : undefined;
    if (problem || mismatch) {
      setErrors({ password: problem ?? undefined, confirm: mismatch });
      return;
    }

    setSaving(true);
    setErrors({});
    try {
      const result = await inviteService.accept(token, password);
      setPage({ kind: "done", result });
    } catch (err) {
      const code = apiErrorStatus(err);
      if (code === 404 || code === 422) {
        // Link used, expired, or the account was set up in another tab
        setPage({ kind: "invalid", message: apiErrorMessage(err) });
      } else {
        setErrors({
          password: code === 400 ? fieldError(err, "password") : undefined,
          form: code === 400 && fieldError(err, "password") ? undefined : apiErrorMessage(err),
        });
      }
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="mb-6 text-lg font-bold text-[#1e3a8a]">
          Auto <span className="text-amber-500">Care</span>
        </p>

        {page.kind === "checking" && (
          <p className="text-sm text-[#566174]">Checking your link…</p>
        )}

        {page.kind === "invalid" && (
          <div>
            <Link2Off size={28} aria-hidden="true" className="mb-3 text-red-600" />
            <h1 className="text-xl font-semibold text-[#111827]">This link can't be used</h1>
            <p className="mt-2 text-sm text-[#566174]">{page.message}</p>
          </div>
        )}

        {page.kind === "done" && (
          <div>
            <CheckCircle2 size={28} aria-hidden="true" className="mb-3 text-emerald-600" />
            <h1 className="text-xl font-semibold text-[#111827]">You're all set</h1>
            <p className="mt-2 text-sm text-[#566174]">{page.result.message}</p>
            {forStaff ? (
              <Link
                to={ROUTES.LOGIN}
                className="mt-5 inline-block rounded-lg bg-[#1e3a8a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#172e6e]"
              >
                Go to sign in
              </Link>
            ) : (
              <p className="mt-4 text-sm text-[#566174]">
                You can close this page and sign in to the Auto Care app.
              </p>
            )}
          </div>
        )}

        {page.kind === "ready" && (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <h1 className="text-xl font-semibold text-[#111827]">
                Hi {page.preview.firstName}, set your password
              </h1>
              <p className="mt-1 text-sm text-[#566174]">
                You'll sign in with <span className="font-medium text-[#111827]">{page.preview.email}</span>.
                This link works until {formatInviteDateTime(page.preview.expiresAt)}.
              </p>
            </div>

            <FormField
              label="New password"
              htmlFor="new-password"
              required
              helper="At least 8 characters, with a letter and a number."
              error={errors.password}
            >
              <div className="relative">
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass} ${
                    errors.password
                      ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-300 focus:border-[#1e3a8a] focus:ring-blue-100"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </FormField>

            <FormField label="Confirm password" htmlFor="confirm-password" required error={errors.confirm}>
              <input
                id="confirm-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={`${inputClass} ${
                  errors.confirm
                    ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                    : "border-slate-300 focus:border-[#1e3a8a] focus:ring-blue-100"
                }`}
              />
            </FormField>

            {errors.form && (
              <p role="alert" className="text-sm font-medium text-red-600">
                {errors.form}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-[#1e3a8a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#172e6e] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {saving ? "Saving…" : "Set password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
