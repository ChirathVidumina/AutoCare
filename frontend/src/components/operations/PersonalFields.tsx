import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import type {
  PersonalFieldErrors,
  PersonalFormValues,
} from "../../utils/customerValidation";
import FormField from "../ui/FormField";

export interface PersonalFieldsProps {
  values: PersonalFormValues;
  errors: PersonalFieldErrors;
  onChange: <K extends keyof PersonalFormValues>(
    field: K,
    value: PersonalFormValues[K]
  ) => void;
  disabled?: boolean;
  emailReadOnly?: boolean;
  emailHelper?: string;
  onNavigateProfile?: () => void;
}

const baseInput =
  "w-full rounded-lg border bg-[#f5f7fb] px-3.5 py-2.5 text-sm text-[#111827] outline-none placeholder:text-slate-400 focus:bg-white focus:ring-2 disabled:cursor-not-allowed disabled:text-[#566174]";

function inputBorder(hasError?: boolean) {
  return hasError
    ? "border-red-500 bg-red-50/30 focus:border-red-500 focus:ring-red-100"
    : "border-slate-300 focus:border-[#1e3a8a] focus:ring-blue-100";
}

export default function PersonalFields({
  values,
  errors,
  onChange,
  disabled = false,
  emailReadOnly = false,
  emailHelper = "For invoices and reminders. Not a login.",
  onNavigateProfile,
}: PersonalFieldsProps) {
  const phoneErrorNode = errors.phoneLocal ? (
    <span>
      {errors.phoneLocal}{" "}
      {errors.duplicatePhoneOwner && (
        <Link
          to={`/customers/${errors.duplicatePhoneOwner.id}`}
          onClick={onNavigateProfile}
          className="font-semibold text-[#1d4ed8] underline"
        >
          Open profile
        </Link>
      )}
    </span>
  ) : undefined;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="mb-4 text-sm font-semibold text-[#1e3a8a]">
        Personal Information
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="First Name"
          htmlFor="cust-first-name"
          required
          error={errors.firstName}
        >
          <input
            id="cust-first-name"
            type="text"
            value={values.firstName}
            disabled={disabled}
            onChange={(e) => onChange("firstName", e.target.value)}
            placeholder="e.g. Lasith"
            className={`${baseInput} ${inputBorder(Boolean(errors.firstName))}`}
          />
        </FormField>

        <FormField
          label="Last Name"
          htmlFor="cust-last-name"
          required
          error={errors.lastName}
        >
          <input
            id="cust-last-name"
            type="text"
            value={values.lastName}
            disabled={disabled}
            onChange={(e) => onChange("lastName", e.target.value)}
            placeholder="e.g. Perera"
            className={`${baseInput} ${inputBorder(Boolean(errors.lastName))}`}
          />
        </FormField>

        <FormField
          label="Phone Number"
          htmlFor="cust-phone"
          required
          helper="Sri Lankan mobile number"
          error={phoneErrorNode}
        >
          <div
            className={`flex overflow-hidden rounded-lg border bg-[#f5f7fb] focus-within:bg-white focus-within:ring-2 ${
              errors.phoneLocal
                ? "border-red-500 focus-within:border-red-500 focus-within:ring-red-100"
                : "border-slate-300 focus-within:border-[#1e3a8a] focus-within:ring-blue-100"
            }`}
          >
            <span className="flex items-center border-r border-slate-300 bg-slate-100 px-3 text-sm font-medium text-[#566174]">
              +94
            </span>
            <input
              id="cust-phone"
              type="tel"
              value={values.phoneLocal}
              disabled={disabled}
              onChange={(e) => onChange("phoneLocal", e.target.value)}
              placeholder="77 123 4567"
              className="w-full bg-transparent px-3 py-2.5 text-sm text-[#111827] outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:text-[#566174]"
            />
          </div>
        </FormField>

        <FormField
          label={emailReadOnly ? "Email" : "Email (optional)"}
          htmlFor="cust-email"
          helper={emailHelper}
          error={errors.email}
        >
          <div className="relative">
            <input
              id="cust-email"
              type="email"
              value={values.email}
              disabled={disabled || emailReadOnly}
              onChange={(e) => onChange("email", e.target.value)}
              placeholder="e.g. lasith.perera@example.com"
              className={`${baseInput} ${inputBorder(Boolean(errors.email))} ${
                emailReadOnly ? "pr-9" : ""
              }`}
            />
            {emailReadOnly && (
              <Lock
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            )}
          </div>
        </FormField>

        <FormField label="Street" htmlFor="cust-street">
          <input
            id="cust-street"
            type="text"
            value={values.street}
            disabled={disabled}
            onChange={(e) => onChange("street", e.target.value)}
            placeholder="e.g. 25 Maradana Road"
            className={`${baseInput} ${inputBorder(false)}`}
          />
        </FormField>

        <FormField label="City" htmlFor="cust-city">
          <input
            id="cust-city"
            type="text"
            value={values.city}
            disabled={disabled}
            onChange={(e) => onChange("city", e.target.value)}
            placeholder="e.g. Colombo 10"
            className={`${baseInput} ${inputBorder(false)}`}
          />
        </FormField>
      </div>
    </section>
  );
}