import { getCustomerById, getVehicleById } from "../mocks/customersData";
import type { JobCard, JobCardStatus, Priority } from "../types/operations";
import { fullName } from "./formatters";

export type JobCardTab = "All" | JobCardStatus;

export interface JobCardFilterState {
  tab: JobCardTab;
  search: string;
  priority: "All" | Priority;
  mechanic: string; // "All" | "Unassigned" | mechanic name
  dateFrom: string; // "YYYY-MM-DD" or ""
  dateTo: string; // "YYYY-MM-DD" or ""
  page: number;
}

export const initialJobCardFilters: JobCardFilterState = {
  tab: "All",
  search: "",
  priority: "All",
  mechanic: "All",
  dateFrom: "",
  dateTo: "",
  page: 1,
};

export function filterJobCards(
  jobs: JobCard[],
  filters: Omit<JobCardFilterState, "page">
): JobCard[] {
  const query = filters.search.trim().toLowerCase();
  const compactQuery = query.replace(/\s+/g, "");

  return jobs.filter((job) => {
    if (filters.tab !== "All" && job.status !== filters.tab) return false;
    if (filters.priority !== "All" && job.priority !== filters.priority) return false;

    const jobMechanic = job.leadMechanic?.trim() || "Unassigned";
    if (filters.mechanic !== "All" && jobMechanic !== filters.mechanic) return false;

    const createdDate = job.audit.createdAt.slice(0, 10);
    if (filters.dateFrom && createdDate < filters.dateFrom) return false;
    if (filters.dateTo && createdDate > filters.dateTo) return false;

    if (!query) return true;

    const customer = getCustomerById(job.customerId);
    const vehicle = getVehicleById(job.vehicleId);

    const customerName = customer
      ? fullName(customer.firstName, customer.lastName).toLowerCase()
      : "";
    const phone = customer ? customer.phone.replace(/\s+/g, "").toLowerCase() : "";
    const plate = vehicle ? vehicle.plateNo.replace(/\s+/g, "").toLowerCase() : "";
    const vehicleName = vehicle ? `${vehicle.make} ${vehicle.model}`.toLowerCase() : "";

    return (
      job.id.toLowerCase().includes(query) ||
      customerName.includes(query) ||
      phone.includes(compactQuery) ||
      plate.includes(compactQuery) ||
      vehicleName.includes(query)
    );
  });
}