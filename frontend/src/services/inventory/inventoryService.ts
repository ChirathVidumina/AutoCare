/**
 * Inventory and Staff Service (M5 Module)
 * Connects to future Spring Boot endpoints for Inventory and Staff.
 */

import { apiClient } from "../apiClient";
import type {
  InventoryItem,
  NewStockMovement,
  StockMovement,
} from "../../types/inventory";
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

  async archiveItem(id: string): Promise<void> {
    return apiClient.delete<void>(`inventory/items/${id}`);
  },

  // Stock Movements
  async getStockMovements(): Promise<StockMovement[]> {
    return apiClient.get<StockMovement[]>("inventory/movements");
  },

  async recordStockMovement(data: NewStockMovement): Promise<StockMovement> {
    return apiClient.post<StockMovement>("inventory/movements", data);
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
