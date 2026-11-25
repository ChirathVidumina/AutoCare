/**
 * Booking and Billing Service (M4 Module)
 * Connects to future Spring Boot endpoints for Invoices and Billing.
 */

import { apiClient } from "../apiClient";
import type { Invoice } from "../../types/billing";

export const billingService = {
  async getInvoices(): Promise<Invoice[]> {
    return apiClient.get<Invoice[]>("billing/invoices");
  },

  async getInvoiceById(id: string): Promise<Invoice> {
    return apiClient.get<Invoice>(`billing/invoices/${id}`);
  },

  async createInvoice(data: Partial<Invoice>): Promise<Invoice> {
    return apiClient.post<Invoice>("billing/invoices", data);
  },

  async updateInvoiceStatus(id: string, status: Invoice["status"]): Promise<Invoice> {
    return apiClient.put<Invoice>(`billing/invoices/${id}/status`, { status });
  },
};
