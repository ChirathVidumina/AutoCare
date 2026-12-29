/**
 * Service Catalogue Service (M3 Module)
 * Connects to future Spring Boot endpoints for Service Catalogue.
 */

import { apiClient } from "../apiClient";
import type { CatalogueItem, Category } from "../../types/catalogue";

export const catalogueService = {
  // Categories
  async getCategories(): Promise<Category[]> {
    return apiClient.get<Category[]>("catalogue/categories");
  },

  async createCategory(data: Partial<Category>): Promise<Category> {
    return apiClient.post<Category>("catalogue/categories", data);
  },

  async updateCategory(id: string, data: Partial<Category>): Promise<Category> {
    return apiClient.put<Category>(`catalogue/categories/${id}`, data);
  },

  async deleteCategory(id: string): Promise<void> {
    return apiClient.delete<void>(`catalogue/categories/${id}`);
  },

  // Services & Packages
  async getServices(): Promise<CatalogueItem[]> {
    return apiClient.get<CatalogueItem[]>("catalogue/services");
  },

  async createService(data: Partial<CatalogueItem>): Promise<CatalogueItem> {
    return apiClient.post<CatalogueItem>("catalogue/services", data);
  },

  async updateService(id: string, data: Partial<CatalogueItem>): Promise<CatalogueItem> {
    return apiClient.put<CatalogueItem>(`catalogue/services/${id}`, data);
  },

  async deleteService(id: string): Promise<void> {
    return apiClient.delete<void>(`catalogue/services/${id}`);
  },
};
