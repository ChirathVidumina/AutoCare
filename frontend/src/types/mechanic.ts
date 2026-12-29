import type { AuditInfo } from "./operations";

/**
 * Mechanic Types for AutoCare (M5 Module)
 * Mechanics are not staff: they don't log in. Staff assign them to work.
 */

/** Each specialization with the service categories it covers. */
export const SPECIALIZATION_CATEGORIES = {
  "General Mechanic": ["Maintenance", "Brakes & Suspension"],
  "Engine & Diagnostics Technician": ["Engine & Diagnostics"],
  "Hybrid & EV Technician": ["Hybrid & EV"],
  "Auto Electrician": ["Electrical & Battery"],
  "A/C Technician": ["Air Conditioning"],
  "Tyre & Alignment Technician": ["Tyres & Alignment"],
  "Body & Paint Technician": ["Body & Paint"],
  "Detailer / Wash Bay Attendant": ["Body Wash & Detailing"],
} as const;
export type Specialization = keyof typeof SPECIALIZATION_CATEGORIES;
export const SPECIALIZATIONS = Object.keys(SPECIALIZATION_CATEGORIES) as Specialization[];

export const MECHANIC_LEVELS = ["Lead / Senior", "Mechanic", "Junior / Apprentice"] as const;
export type MechanicLevel = (typeof MECHANIC_LEVELS)[number];

/** "on-job" is never saved: it comes from having an active assignment. */
export type MechanicStatus = "available" | "on-job" | "inactive";

export interface Mechanic {
  id: string; // "MEC-0001"
  name: string;
  phone: string; // "+94712345678"
  specialization: Specialization;
  level: MechanicLevel;
  joinedDate: string; // "YYYY-MM-DD"
  active: boolean;
  jobsDone: number;
  jobsThisMonth: number;
  jobsLastMonth: number;
  /** Average actual time against the estimate in percent; -6 means 6% faster. */
  timeVsEstimate?: number;
  liveAssists: number;
  archived?: boolean;
  audit: AuditInfo;
}

/** The fields filled in on the add and edit pages. */
export type MechanicFormData = Pick<
  Mechanic,
  "name" | "phone" | "specialization" | "level" | "joinedDate" | "active"
>;

/** A job card task ("JC-0142", task 1) or a live assist session ("LAS-0087"). */
interface MechanicWork {
  mechanicId: string;
  reference: string;
  taskNo?: number;
  vehicle: string;
  work: string;
}

export interface MechanicAssignment extends MechanicWork {
  assignedBy: string;
  assignedAt: string; // local ISO date-time
}

export interface CompletedWork extends MechanicWork {
  estHours?: number; // live assists have no estimate
  actualHours: number;
  completedAt: string; // "YYYY-MM-DD"
}
