/**
 * Booking and Billing Types for AutoCare (M4 Module)
 * Invoices, Line Items, and Payment Details.
 */

import type { AuditInfo } from "./operations";

export type InvoiceStatus = "Paid" | "Pending" | "Overdue" | "Draft";
export type InvoiceSource = "Job card" | "Package purchase";
export type InvoiceItemType = "Service" | "Part" | "Package";
export type PaymentMethod = "Cash" | "Card" | "Bank";

export interface InvoiceItem {
  name: string;
  type: InvoiceItemType;
  qty: number;
  unitPrice: number;
  note?: string;
}

export interface Invoice {
  id: string;
  source: InvoiceSource;
  jobCardId?: string; // set when source is "Job card"
  customerPackageId?: string; // set when source is "Package purchase"
  customer: string;
  phone: string;
  email: string;
  address: string;
  vehicle?: string; // a package purchase has no vehicle
  plate?: string;
  vin?: string;
  mileage?: string;
  date: string; // issue date, YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  status: InvoiceStatus;
  paymentMethod?: PaymentMethod; // not known until the customer pays
  taxRate: number; // percent, kept from the issue date
  serviceCharge: number; // LKR, kept from the issue date
  discount: number; // flat LKR amount
  items: InvoiceItem[];
  archived?: boolean; // soft delete: hidden from lists, never removed
  audit: AuditInfo;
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
