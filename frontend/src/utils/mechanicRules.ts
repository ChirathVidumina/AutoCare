import type {
  Mechanic,
  MechanicAssignment,
  MechanicFormData,
  MechanicLevel,
  MechanicStatus,
  Specialization,
} from "../types/mechanic";
import { normalizePhoneLocalDigits, toStoredPhone } from "./customerValidation";
import { formatDate, formatPhone } from "./formatters";

/** Form inputs. Empty string means "not filled in". */
export interface MechanicFormValues {
  name: string;
  phone: string;
  specialization: Specialization | "";
  level: MechanicLevel | "";
  joinedDate: string;
  active: boolean;
}

export type MechanicFormErrors = Partial<Record<keyof MechanicFormValues, string>>;

export const EMPTY_MECHANIC_FORM: MechanicFormValues = {
  name: "",
  phone: "",
  specialization: "",
  level: "",
  joinedDate: "",
  active: true,
};

export function toMechanicForm(mechanic: Mechanic): MechanicFormValues {
  return {
    name: mechanic.name,
    phone: formatPhone(mechanic.phone),
    specialization: mechanic.specialization,
    level: mechanic.level,
    joinedDate: mechanic.joinedDate,
    active: mechanic.active,
  };
}

/** Call only after validateMechanicForm returned no errors. */
export function toMechanicData(values: MechanicFormValues): MechanicFormData {
  return {
    name: values.name.trim(),
    phone: toStoredPhone(values.phone),
    specialization: values.specialization as Specialization,
    level: values.level as MechanicLevel,
    joinedDate: values.joinedDate,
    active: values.active,
  };
}

/** Pass the ID of the mechanic being edited; leave it out when adding one. */
export function validateMechanicForm(
  values: MechanicFormValues,
  mechanics: Mechanic[],
  editingId?: string
): MechanicFormErrors {
  const errors: MechanicFormErrors = {};

  if (!values.name.trim()) errors.name = "Full name is required.";

  const digits = normalizePhoneLocalDigits(values.phone);
  if (!digits) errors.phone = "Phone number is required.";
  else if (!/^7\d{8}$/.test(digits))
    errors.phone = "Enter a valid Sri Lankan mobile number, e.g. +94 71 234 5678.";
  else {
    const owner = mechanics.find(
      (mechanic) =>
        !mechanic.archived &&
        mechanic.id !== editingId &&
        mechanic.phone === `+94${digits}`
    );
    if (owner) errors.phone = `${owner.name} (${owner.id}) already uses this number.`;
  }

  if (!values.specialization) errors.specialization = "Select a specialization.";
  if (!values.joinedDate) errors.joinedDate = "Joining date is required.";
  if (!values.level) errors.level = "Select a level.";

  return errors;
}

export function assignmentsOf(
  mechanic: Mechanic,
  assignments: MechanicAssignment[]
): MechanicAssignment[] {
  return assignments.filter((assignment) => assignment.mechanicId === mechanic.id);
}

export function getMechanicStatus(
  mechanic: Mechanic,
  assignments: MechanicAssignment[]
): MechanicStatus {
  if (assignmentsOf(mechanic, assignments).length > 0) return "on-job";
  return mechanic.active ? "available" : "inactive";
}

/** Search by name or phone number ("071 234", "+94 71 234" or "71234"). */
export function matchesMechanic(mechanic: Mechanic, searchText: string): boolean {
  const keyword = searchText.trim().toLowerCase();
  if (!keyword || mechanic.name.toLowerCase().includes(keyword)) return true;
  if (!/^[+\d\s()-]+$/.test(keyword)) return false;
  const digits = keyword.replace(/\D/g, "").replace(/^0/, "");
  return digits !== "" && mechanic.phone.includes(digits);
}

/** "JC-0142 · Task 1", or only the number for a live assist. */
export function workLabel(work: { reference: string; taskNo?: number }): string {
  return work.taskNo ? `${work.reference} · Task ${work.taskNo}` : work.reference;
}

/** "16 Dec 2026, 9:20 AM" */
export function formatAssignedAt(iso: string): string {
  const [hours, minutes] = iso.split("T")[1].split(":");
  const suffix = Number(hours) < 12 ? "AM" : "PM";
  return `${formatDate(iso)}, ${Number(hours) % 12 || 12}:${minutes} ${suffix}`;
}

/** Whole-number change in percent, or null when there is nothing to compare with. */
export function percentChange(current: number, previous: number): number | null {
  return previous === 0 ? null : Math.round(((current - previous) / previous) * 100);
}

export function formatPercent(value: number): string {
  return `${value > 0 ? "+" : ""}${value}%`;
}
