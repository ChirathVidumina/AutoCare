import type { JobCard as M2JobCard } from "../types/operations";
import { jobCards as m2JobCards } from "./jobCardsData";
import { getCustomerById, getVehicleById } from "./customersData";
import type { BillingJobCard, InvoiceItem } from "../types/billing";

// Convert one M2 job card into the shape the billing page uses
export function toBillingJobCard(j: M2JobCard): BillingJobCard {
  const customer = getCustomerById(j.customerId);
  const vehicle = getVehicleById(j.vehicleId);

  const serviceItems: InvoiceItem[] = j.tasks.map((t) => ({
    name: t.name,
    type: "Service",
    qty: 1,
    unitPrice: t.labourCost,
    note: t.mechanic ? `Mechanic: ${t.mechanic}` : undefined,
  }));

  const partItems: InvoiceItem[] = j.parts.map((p) => ({
    name: p.name,
    type: "Part",
    qty: p.qty,
    unitPrice: p.unitPrice,
    note: `Part No: ${p.partNo}`,
  }));

  const address = [customer?.street, customer?.city].filter(Boolean).join(", ");

  return {
    id: j.id,
    customer: customer ? `${customer.firstName} ${customer.lastName}` : j.customerId,
    phone: customer?.phone ?? "",
    email: customer?.email ?? "",
    address,
    vehicle: vehicle
      ? `${vehicle.year ? `${vehicle.year} ` : ""}${vehicle.make} ${vehicle.model}`
      : j.vehicleId,
    plate: vehicle?.plateNo ?? "",
    items: [...serviceItems, ...partItems],
  };
}

// Job cards that can still be billed (hide Invoiced and Cancelled ones)
export function getBillingJobCards(): BillingJobCard[] {
  return m2JobCards
    .filter((j) => j.status !== "Invoiced" && j.status !== "Cancelled")
    .map(toBillingJobCard);
}

export const billingJobCards: BillingJobCard[] = getBillingJobCards();