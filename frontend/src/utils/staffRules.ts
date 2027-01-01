import type {
  Gender,
  StaffFormData,
  StaffMember,
  StaffStatus,
  SystemRole,
} from "../types/staff";
import { normalizePhoneLocalDigits, toStoredPhone } from "./customerValidation";
import { toISODateString } from "./date";
import { formatDate, formatPhone, fullName } from "./formatters";
import { isValidEmail } from "./validation";

/** Form inputs. Empty string means "not filled in". */
export interface StaffFormValues {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender | "";
  email: string;
  phone: string;
  address: string;
  jobTitle: string;
  joinedDate: string;
  systemRole: SystemRole | "";
  status: StaffStatus;
  avatarUrl?: string;
}

export type StaffFieldName = Exclude<keyof StaffFormValues, "avatarUrl">;
export type StaffFormErrors = Partial<Record<StaffFieldName, string>>;

export const EMPTY_STAFF_FORM: StaffFormValues = {
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  gender: "",
  email: "",
  phone: "",
  address: "",
  jobTitle: "",
  joinedDate: "",
  systemRole: "",
  status: "active",
};

export function toStaffForm(member: StaffMember): StaffFormValues {
  return {
    firstName: member.firstName,
    lastName: member.lastName,
    dateOfBirth: member.dateOfBirth ?? "",
    gender: member.gender ?? "",
    email: member.email,
    phone: formatPhone(member.phone),
    address: member.address ?? "",
    jobTitle: member.jobTitle,
    joinedDate: member.joinedDate,
    systemRole: member.systemRole,
    status: member.status,
    avatarUrl: member.avatarUrl,
  };
}

/** Call only after validateStaffForm returned no errors. */
export function toStaffData(values: StaffFormValues): StaffFormData {
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    dateOfBirth: values.dateOfBirth || undefined,
    gender: values.gender || undefined,
    email: values.email.trim().toLowerCase(),
    phone: toStoredPhone(values.phone),
    address: values.address.trim() || undefined,
    jobTitle: values.jobTitle.trim(),
    joinedDate: values.joinedDate,
    systemRole: values.systemRole as SystemRole,
    status: values.status,
    avatarUrl: values.avatarUrl,
  };
}

/** True when nobody else could manage staff accounts without this person. */
export function isLastActiveAdmin(member: StaffMember, staff: StaffMember[]): boolean {
  const isActiveAdmin = (person: StaffMember) =>
    !person.archived &&
    person.status === "active" &&
    person.systemRole === "Administrator";
  return (
    isActiveAdmin(member) &&
    !staff.some((other) => other.id !== member.id && isActiveAdmin(other))
  );
}

/** Pass the member being edited; leave it out when adding someone. */
export function validateStaffForm(
  values: StaffFormValues,
  staff: StaffMember[],
  editing?: StaffMember
): StaffFormErrors {
  const errors: StaffFormErrors = {};
  const others = staff.filter((member) => !member.archived && member.id !== editing?.id);
  const email = values.email.trim().toLowerCase();

  if (!values.firstName.trim()) errors.firstName = "First name is required.";
  if (!values.lastName.trim()) errors.lastName = "Last name is required.";

  if (values.dateOfBirth) {
    if (values.dateOfBirth >= toISODateString(new Date()))
      errors.dateOfBirth = "Date of birth must be in the past.";
    else if (values.joinedDate && values.dateOfBirth >= values.joinedDate)
      errors.dateOfBirth = "Date of birth must be before the date of joining.";
  }

  if (!email) errors.email = "Email address is required.";
  else if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
  else {
    const owner = others.find((member) => member.email.toLowerCase() === email);
    if (owner)
      errors.email = `${fullName(owner.firstName, owner.lastName)} (${owner.id}) already uses this email.`;
  }

  const phoneDigits = normalizePhoneLocalDigits(values.phone);
  if (!phoneDigits) errors.phone = "Phone number is required.";
  else if (!/^7\d{8}$/.test(phoneDigits))
    errors.phone = "Enter a valid Sri Lankan mobile number, e.g. +94 77 123 4567.";

  if (!values.jobTitle.trim()) errors.jobTitle = "Job title is required.";
  if (!values.joinedDate) errors.joinedDate = "Date of joining is required.";
  if (!values.systemRole) errors.systemRole = "Select a system role.";

  if (editing && isLastActiveAdmin(editing, staff)) {
    if (values.systemRole && values.systemRole !== "Administrator")
      errors.systemRole = "This is the last active administrator. Add another one first.";
    if (values.status !== "active")
      errors.status = "This is the last active administrator. Add another one first.";
  }

  return errors;
}

/** Search by name, email or phone number ("077 111", "+94 77 111" or "77111"). */
export function matchesStaff(member: StaffMember, searchText: string): boolean {
  const keyword = searchText.trim().toLowerCase();
  if (!keyword) return true;
  if (
    fullName(member.firstName, member.lastName).toLowerCase().includes(keyword) ||
    member.email.toLowerCase().includes(keyword)
  )
    return true;

  if (!/^[+\d\s()-]+$/.test(keyword)) return false;
  const digits = keyword.replace(/\D/g, "").replace(/^0/, "");
  return digits !== "" && member.phone.includes(digits);
}

export function joinedThisMonth(joinedDate: string, now = new Date()): boolean {
  return joinedDate.slice(0, 7) === toISODateString(now).slice(0, 7);
}

export function joinedThisQuarter(joinedDate: string, now = new Date()): boolean {
  const [year, month] = joinedDate.split("-").map(Number);
  return (
    year === now.getFullYear() &&
    Math.floor((month - 1) / 3) === Math.floor(now.getMonth() / 3)
  );
}

/** Time since joining: "6 yrs", "1 yr", "8 months" or "New". */
export function timeWithUs(joinedDate: string, now = new Date()): string {
  const [year, month, day] = joinedDate.split("-").map(Number);
  const months =
    (now.getFullYear() - year) * 12 +
    (now.getMonth() + 1 - month) -
    (now.getDate() < day ? 1 : 0);
  const years = Math.floor(months / 12);
  if (years >= 1) return `${years} ${years === 1 ? "yr" : "yrs"}`;
  if (months >= 1) return `${months} ${months === 1 ? "month" : "months"}`;
  return "New";
}

/** "Today, 8:42 AM", "Yesterday, 5:30 PM", "30 Aug 2026" or "Never". */
export function formatLastLogin(iso: string | undefined, now = new Date()): string {
  if (!iso) return "Never";
  const [date, time] = iso.split("T");
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  const day =
    date === toISODateString(now)
      ? "Today"
      : date === toISODateString(yesterday)
        ? "Yesterday"
        : null;
  if (!day || !time) return formatDate(iso);

  const [hours, minutes] = time.split(":");
  return `${day}, ${Number(hours) % 12 || 12}:${minutes} ${Number(hours) < 12 ? "AM" : "PM"}`;
}
