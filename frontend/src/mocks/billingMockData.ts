import { INVOICE_DUE_DAYS, SERVICE_CHARGE, VAT_PERCENT } from "../constants/operations";
import type { Invoice, InvoiceItem, InvoiceStatus } from "../types/billing";
import type { AuditInfo, JobCard } from "../types/operations";
import { toISODateString } from "../utils/date";
import { fullName } from "../utils/formatters";
import { canArchiveInvoice } from "../utils/invoiceRules";
import { canCreateInvoice } from "../utils/jobCardRules";
import { getCustomerById, getVehicleById } from "./customersData";
import { toBillingJobCard } from "./jobCardAdapter";
import { getJobCardById, updateJobCard } from "./jobCardsData";

/**
 * Same rule as the job card totals:
 * tax = taxRate % of (subtotal + serviceCharge), rounded to 2 decimals
 */
export function calcTotals(
  items: InvoiceItem[],
  taxRate: number,
  discount: number,
  serviceCharge: number
) {
  const subtotal = items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
  const tax = Math.round((subtotal + serviceCharge) * taxRate) / 100;
  const beforeDiscount = subtotal + serviceCharge + tax;
  const appliedDiscount = Math.min(discount, beforeDiscount);
  return {
    subtotal,
    serviceCharge,
    tax,
    discount: appliedDiscount,
    total: beforeDiscount - appliedDiscount,
  };
}

function dueDateFor(issueDate: string): string {
  const due = new Date(`${issueDate}T00:00:00`);
  due.setDate(due.getDate() + INVOICE_DUE_DAYS);
  return toISODateString(due);
}

/** Labour and parts become the invoice lines, so the total equals the job card total. */
function buildJobCardInvoice(
  job: JobCard,
  id: string,
  date: string,
  status: InvoiceStatus,
  audit: AuditInfo
): Invoice {
  return {
    ...toBillingJobCard(job),
    id,
    source: "Job card",
    jobCardId: job.id,
    vin: getVehicleById(job.vehicleId)?.vin,
    mileage: `${job.mileageKm.toLocaleString("en-LK")} km`,
    date,
    dueDate: dueDateFor(date),
    status,
    taxRate: VAT_PERCENT,
    serviceCharge: SERVICE_CHARGE,
    discount: 0,
    audit,
  };
}

// ----- Sample invoices, built from the M2 mock data so amounts always match -----

const sampleAudit = (createdOn: string, updatedOn: string): AuditInfo => ({
  createdBy: "Ruwan Silva",
  createdAt: `${createdOn}T10:00:00`,
  updatedBy: "Nimali Fernando",
  updatedAt: `${updatedOn}T15:00:00`,
});

function sampleJobCardInvoice(
  id: string,
  jobCardId: string,
  date: string,
  status: InvoiceStatus,
  updatedOn: string
): Invoice {
  const job = getJobCardById(jobCardId);
  if (!job) throw new Error(`Sample invoice ${id}: job card ${jobCardId} not found`);
  return buildJobCardInvoice(job, id, date, status, sampleAudit(date, updatedOn));
}

function samplePackageInvoice(
  id: string,
  customerPackageId: string,
  customerId: string,
  date: string,
  status: InvoiceStatus,
  updatedOn: string
): Invoice {
  const customer = getCustomerById(customerId);

  return {
    id,
    source: "Package purchase",
    customerPackageId,
    customer: customer ? fullName(customer.firstName, customer.lastName) : customerId,
    phone: customer?.phone ?? "",
    email: customer?.email ?? "",
    address: [customer?.street, customer?.city].filter(Boolean).join(", "),
    date,
    dueDate: dueDateFor(date),
    status,
    taxRate: VAT_PERCENT,
    serviceCharge: 0, // the service charge is per job card
    discount: 0,
    audit: sampleAudit(date, updatedOn),
    items: [
      {
        name: "Annual Care Pack",
        type: "Package",
        qty: 1,
        unitPrice: 39900,
        note: "Two full services and two alignments in one year",
      },
    ],
  };
}

// Newest first
export const invoices: Invoice[] = [
  samplePackageInvoice("INV-1008", "CPK-0003", "CUS-0005", "2026-12-24", "Draft", "2026-12-24"),
  samplePackageInvoice("INV-1007", "CPK-0002", "CUS-0007", "2026-12-22", "Pending", "2026-12-23"),
  sampleJobCardInvoice("INV-1006", "JC-0141", "2026-12-12", "Paid", "2026-12-15"),
  sampleJobCardInvoice("INV-1005", "JC-0138", "2026-12-12", "Pending", "2026-12-14"),
  sampleJobCardInvoice("INV-1004", "JC-0135", "2026-12-10", "Paid", "2026-12-11"),
  sampleJobCardInvoice("INV-1003", "JC-0112", "2026-11-02", "Pending", "2026-11-03"),
  samplePackageInvoice("INV-1002", "CPK-0001", "CUS-0003", "2026-10-14", "Paid", "2026-10-16"),
  sampleJobCardInvoice("INV-1001", "JC-0061", "2026-05-05", "Paid", "2026-05-08"),
];

export function nextInvoiceId() {
  return `INV-${1000 + invoices.length + 1}`;
}

export function getInvoiceByJobCard(jobCardId: string): Invoice | undefined {
  return invoices.find((i) => i.jobCardId === jobCardId);
}

/** Saves the invoice. Returns false when its job card already has one. */
export function addInvoice(invoice: Invoice): boolean {
  if (invoice.jobCardId && getInvoiceByJobCard(invoice.jobCardId)) return false;
  invoices.unshift(invoice);
  return true;
}

/**
 * Soft delete: the invoice stays in the data, so job card links and revenue totals still
 * include it. Returns false when the invoice is not found or not paid.
 */
export function archiveInvoice(invoiceId: string): boolean {
  const target = invoices.find((i) => i.id === invoiceId);
  if (!target || !canArchiveInvoice(target)) return false;
  target.archived = true;
  return true;
}

/**
 * TEMPORARY: in-memory version of the future "create invoice from job card" endpoint.
 * Creates the invoice and marks the job card Invoiced together.
 * Returns the existing invoice if there is one, or undefined if the job is not Completed.
 */
export function createInvoiceFromJobCard(
  jobCardId: string,
  createdBy: string
): Invoice | undefined {
  const existing = getInvoiceByJobCard(jobCardId);
  if (existing) return existing;

  const job = getJobCardById(jobCardId);
  if (!job || !canCreateInvoice(job)) return undefined;

  const now = new Date();
  const today = toISODateString(now);
  const timestamp = `${today}T${now.toTimeString().slice(0, 8)}`; // local time, like the issue date
  const invoice = buildJobCardInvoice(job, nextInvoiceId(), today, "Pending", {
    createdBy,
    createdAt: timestamp,
  });
  addInvoice(invoice);
  updateJobCard({
    ...job,
    status: "Invoiced",
    audit: { ...job.audit, updatedBy: createdBy, updatedAt: timestamp },
  });
  return invoice;
}
