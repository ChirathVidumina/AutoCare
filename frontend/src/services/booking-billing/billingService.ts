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

  /** The server works out the amounts, so only the job card ID is sent. */
  async createInvoiceFromJobCard(jobCardId: string): Promise<Invoice> {
    return apiClient.post<Invoice>("billing/invoices", { jobCardId });
  },

  async updateInvoiceStatus(id: string, status: Invoice["status"]): Promise<Invoice> {
    return apiClient.put<Invoice>(`billing/invoices/${id}/status`, { status });
  },

  /** Soft delete. The server must also reject invoices that are not paid. */
  async archiveInvoice(id: string): Promise<void> {
    return apiClient.patch<void>(`billing/invoices/${id}/archive`);
  },
};
