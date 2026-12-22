/**
 * Booking and Billing Types for AutoCare (M4 Module)
 * Invoices, Line Items, and Payment Details.
 */

export type InvoiceStatus = "Paid" | "Pending" | "Overdue" | "Draft";
export type PaymentMethod = "Cash" | "Card" | "Bank";

export interface InvoiceItem {
  name: string;
  type: "Service" | "Part";
  qty: number;
  unitPrice: number;
  note?: string;
}

export interface Invoice {
  id: string;
  jobCardId?: string;
  customer: string;
  vehicle: string;
  plate: string;
  date: string;
  dueDate: string;
  status: InvoiceStatus;
  paymentMethod: PaymentMethod;
  taxRate: number;
  discount: number;
  items: InvoiceItem[];
}

export interface BillingJobCard {
  id: string;
  customer: string;
  phone: string;
  email: string;
  address: string;
  vehicle: string;
  plate: string;
  items: InvoiceItem[];
}
