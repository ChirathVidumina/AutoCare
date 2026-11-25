/**
 * Operations Types for AutoCare (M2 Module)
 * Job Cards, Customers, Vehicles, and Dashboard Metrics.
 */

export type CustomerStatus = "Active" | "Pending" | "Inactive";

export interface Vehicle {
  plateNo: string;
  make: string;
  model: string;
  year: number;
  color: string;
  vin?: string;
  lastMileage?: number;
  engineNo?: string;
  notes?: string;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  nic?: string;
  status: CustomerStatus;
  joinedDate: string;
  vehicles: Vehicle[];
  notes?: string;
}

export type JobCardStatus = "Open" | "In Progress" | "Completed" | "Invoiced" | "Cancelled";
export type JobPriority = "Low" | "Medium" | "High";
export type ServiceStatus = "Pending" | "In Progress" | "Completed";

export interface ServiceItem {
  id: string;
  description: string;
  type: string;
  labourCost: number;
  status: ServiceStatus;
  mechanic?: string;
  estimatedHours?: number;
  completedAt?: string;
}

export interface PartItem {
  id: string;
  partNo: string;
  name: string;
  qty: number;
  unitPrice: number;
  category: string;
}

export interface JobCard {
  id: string;
  customer: string;
  vehicle: string;
  plateNo: string;
  assignedMechanic: string;
  status: JobCardStatus;
  priority: JobPriority;
  createdDate: string;
  promisedDate: string;
  fuelLevel: string;
  odometerReading: number;
  customerComplaints: string[];
  services: ServiceItem[];
  parts: PartItem[];
  customerInfo: {
    phone: string;
    email: string;
    address: string;
  };
  inspectionPhotos?: string[];
}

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

export type JobStatus = "In Progress" | "Pending Inspection" | "Waiting on Parts" | "Completed";

export interface PendingJob {
  id: string;
  customer: string;
  vehicle: string;
  service: string;
  status: JobStatus;
  mechanic: string;
  timeRemaining: string;
}
