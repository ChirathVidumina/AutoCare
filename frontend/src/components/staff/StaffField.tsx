import type { HTMLInputTypeAttribute } from "react";
import { GENDERS, SYSTEM_ROLES } from "../../types/staff";
import type {
  StaffFieldName,
  StaffFormErrors,
  StaffFormValues,
} from "../../utils/staffRules";
import FormField from "../ui/FormField";
import { staffInputClass } from "./staffStyles";

export type StaffFieldChange = (name: StaffFieldName, value: string) => void;

export interface StaffFieldProps {
  name: StaffFieldName;
  values: StaffFormValues;
  errors: StaffFormErrors;
  onChange: StaffFieldChange;
}

interface FieldConfig {
  label: string;
  required?: boolean;
  type?: HTMLInputTypeAttribute;
  placeholder?: string;
  helper?: string;
  maxLength?: number;
  options?: { value: string; label: string }[];
}

const same = (value: string) => ({ value, label: value });

// Maximum lengths match the staff and app_user tables.
const fields: Record<StaffFieldName, FieldConfig> = {
  firstName: { label: "First Name", required: true, placeholder: "e.g. Dasun", maxLength: 50 },
  lastName: { label: "Last Name", required: true, placeholder: "e.g. Perera", maxLength: 50 },
  dateOfBirth: { label: "Date Of Birth", type: "date" },
  gender: {
    label: "Gender",
    options: [{ value: "", label: "Select gender" }, ...GENDERS.map(same)],
  },
  email: {
    label: "Email Address",
    required: true,
    type: "email",
    placeholder: "e.g. dasun.perera@gmail.com",
    maxLength: 150,
  },
  phone: {
    label: "Phone Number",
    required: true,
    type: "tel",
    placeholder: "+94 77 123 4567",
    helper: "Sri Lankan mobile number",
  },
  address: { label: "Residential Address", placeholder: "Maradana, Colombo 10", maxLength: 200 },
  jobTitle: {
    label: "Job title",
    required: true,
    placeholder: "e.g. Service Advisor",
    maxLength: 40,
  },
  joinedDate: { label: "Date of Joining", required: true, type: "date" },
  systemRole: {
    label: "System role",
    required: true,
    options: [{ value: "", label: "Select system role" }, ...SYSTEM_ROLES.map(same)],
  },
  status: {
    label: "Account status",
    required: true,
    options: [
      { value: "active", label: "Active" },
      { value: "inactive", label: "Inactive" },
    ],
  },
};

/** One labelled input of the staff form, shared by the add and edit pages. */
export default function StaffField({ name, values, errors, onChange }: StaffFieldProps) {
  const { label, required, helper, options, ...input } = fields[name];
  const error = errors[name];
  const id = `staff-${name}`;
  const shared = {
    id,
    value: values[name],
    required,
    "aria-invalid": Boolean(error),
    className: staffInputClass(Boolean(error)),
  };

  return (
    <FormField label={label} htmlFor={id} required={required} helper={helper} error={error}>
      {options ? (
        <select {...shared} onChange={(e) => onChange(name, e.target.value)}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input {...input} {...shared} onChange={(e) => onChange(name, e.target.value)} />
      )}
    </FormField>
  );
}
