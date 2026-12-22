/**
 * Operations Service (M2 Module)
 * Connects to future Spring Boot endpoints for Operations, Job Cards, and Customers.
 */

import { apiClient } from "../apiClient";
import type { Customer, JobCard, Stat, MechanicPerformance } from "../../types/operations";

export const operationsService = {
  // Dashboard Metrics
  async getDashboardStats(): Promise<Stat[]> {
    return apiClient.get<Stat[]>("operations/dashboard/stats");
  },

  async getMechanicLeaderboard(): Promise<MechanicPerformance[]> {
    return apiClient.get<MechanicPerformance[]>("operations/dashboard/mechanics");
  },

  // Job Cards
  async getJobCards(): Promise<JobCard[]> {
    return apiClient.get<JobCard[]>("operations/job-cards");
  },

  async getJobCardById(id: string): Promise<JobCard> {
    return apiClient.get<JobCard>(`operations/job-cards/${id}`);
  },

  async createJobCard(data: Partial<JobCard>): Promise<JobCard> {
    return apiClient.post<JobCard>("operations/job-cards", data);
  },

  async updateJobCard(id: string, data: Partial<JobCard>): Promise<JobCard> {
    return apiClient.put<JobCard>(`operations/job-cards/${id}`, data);
  },

  // Customers
  async getCustomers(): Promise<Customer[]> {
    return apiClient.get<Customer[]>("operations/customers");
  },

  async getCustomerById(id: string): Promise<Customer> {
    return apiClient.get<Customer>(`operations/customers/${id}`);
  },

  async createCustomer(data: Partial<Customer>): Promise<Customer> {
    return apiClient.post<Customer>("operations/customers", data);
  },

  async updateCustomer(id: string, data: Partial<Customer>): Promise<Customer> {
    return apiClient.put<Customer>(`operations/customers/${id}`, data);
  },
};
