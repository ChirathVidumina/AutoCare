import type { Invoice, InvoiceStatus } from "../types/billing";
import { toISODateString } from "./date";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Status to show: a pending invoice becomes overdue the day after its due date. */
export function getInvoiceStatus(invoice: Invoice): InvoiceStatus {
  const today = toISODateString(new Date());
  if (invoice.status === "Pending" && invoice.dueDate < today) return "Overdue";
  return invoice.status;
}

/** Whole days since the due date, or 0 when the invoice is not overdue. */
export function getDaysOverdue(invoice: Invoice): number {
  if (getInvoiceStatus(invoice) !== "Overdue") return 0;
  const today = toISODateString(new Date());
  return Math.max(0, Math.round((Date.parse(today) - Date.parse(invoice.dueDate)) / DAY_MS));
}
