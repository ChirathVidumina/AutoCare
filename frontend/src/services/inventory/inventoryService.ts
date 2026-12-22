/**
 * Inventory and Staff Service (M5 Module)
 * Connects to future Spring Boot endpoints for Inventory and Staff.
 */

import { apiClient } from "../apiClient";
import type { InventoryItem } from "../../types/inventory";
import type { StaffMember } from "../../types/staff";

export const inventoryService = {
  // Inventory Items
  async getInventoryItems(): Promise<InventoryItem[]> {
    return apiClient.get<InventoryItem[]>("inventory/items");
  },

  async createItem(data: Partial<InventoryItem>): Promise<InventoryItem> {
    return apiClient.post<InventoryItem>("inventory/items", data);
  },

  async updateItem(id: string, data: Partial<InventoryItem>): Promise<InventoryItem> {
    return apiClient.put<InventoryItem>(`inventory/items/${id}`, data);
  },

  async deleteItem(id: string): Promise<void> {
    return apiClient.delete<void>(`inventory/items/${id}`);
  },

  // Staff
  async getStaffMembers(): Promise<StaffMember[]> {
    return apiClient.get<StaffMember[]>("inventory/staff");
  },

  async addStaffMember(data: Partial<StaffMember>): Promise<StaffMember> {
    return apiClient.post<StaffMember>("inventory/staff", data);
  },

  async updateStaffMember(id: string, data: Partial<StaffMember>): Promise<StaffMember> {
    return apiClient.put<StaffMember>(`inventory/staff/${id}`, data);
  },
};
