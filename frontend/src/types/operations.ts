/**
 * Operations Types for AutoCare (M2 Module)
 * Customers, Vehicles, Job Cards, and Dashboard Metrics.
 */

export type CustomerType = "Registered" | "Walk-in";

export interface AuditInfo {
  createdBy: string;
  createdAt: string; // ISO date-time
  updatedBy?: string;
  updatedAt?: string; // ISO date-time
}

export interface Customer {
  id: string; // "CUS-0001"
  type: CustomerType;
  firstName: string;
  lastName: string;
  phone: string; // "+94771234567"
  email?: string; // optional, not a login
  street?: string;
  city?: string;
  accountActive?: boolean; // registered customers only
  archived: boolean;
  audit: AuditInfo;
}

export type FuelType = "Petrol" | "Diesel" | "Hybrid" | "Electric";
export type Transmission = "Auto" | "Manual";

export interface Vehicle {
  id: string; // "VEH-0001"
  customerId: string;
  plateNo: string; // "WP CAB-4521", unique
  make: string;
  model: string;
  year?: number;
  engineType?: string; // "1.5L Hybrid"
  vin?: string; // 17 characters, unique
  fuelType: FuelType;
  transmission: Transmission;
  audit: AuditInfo;
}

export type JobCardStatus =
  | "Open"
  | "In progress"
  | "Completed"
  | "Invoiced"
  | "Cancelled";

export type Priority = "Low" | "Normal" | "High";
export type TaskStatus = "Pending" | "In progress" | "Completed";

export interface JobTask {
  id: string;
  serviceId?: string; // from the M3 catalogue; empty for a custom task
  name: string;
  mechanic?: string;
  estHours: number;
  actualHours?: number;
  labourCost: number; // LKR
  status: TaskStatus;
}

export interface JobPart {
  partNo: string;
  name: string;
  qty: number;
  unitPrice: number; // LKR
}

export interface JobCard {
  id: string; // "JC-0146"
  customerId: string;
  vehicleId: string;
  status: JobCardStatus;
  priority: Priority;
  issue: string;
  notes: string; // for mechanics
  mileageKm: number;
  fuelLevel: number; // 0 to 100
  leadMechanic?: string;
  leadAssignedBy?: string;
  leadAssignedAt?: string; // ISO date-time
  tasks: JobTask[];
  parts: JobPart[];
  completedAt?: string; // ISO date-time
  audit: AuditInfo;
}

export interface JobCardTotals {
  labour: number;
  parts: number;
  subtotal: number;
  serviceCharge: number;
  vat: number;
  grandTotal: number;
}

// Dashboard types (unchanged)

export interface Stat {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  timeframe: string;
  iconName: string;
}

export interface DailyRevenue {
  day: string;
  revenue: number;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
}

export interface MechanicPerformance {
  name: string;
  jobsCompleted: number;
  efficiency: number;
  rating: number;
}

export type JobStatus =
  | "In Progress"
  | "Pending Inspection"
  | "Waiting on Parts"
  | "Completed";

export interface PendingJob {
  id: string;
  customer: string;
  vehicle: string;
  service: string;
  status: JobStatus;
  mechanic: string;
  timeRemaining: string;
}