/**
 * Inventory Types for AutoCare (M5 Module)
 * Stock status, items, and stock movements.
 */

import type { AuditInfo } from "./operations";

export type StockStatus = "in-stock" | "low-stock" | "out-of-stock";

export interface InventoryItem {
  id: string;
  name: string;
  partNumber: string;
  category: string;
  price: number;
  quantity: number;
  lowStockAlert: number;
  description?: string;
  allowBackOrder?: boolean;
  qrCode?: string;
  imageUrl?: string;
  /** ISO date of the last low stock alert. */
  lastAlertAt?: string;
  /** Archived items are hidden from every list. */
  archived?: boolean;
  audit?: AuditInfo;
}

/** Fields the user fills in on the item form. */
export type ItemFormData = Pick<
  InventoryItem,
  | "name"
  | "partNumber"
  | "category"
  | "price"
  | "quantity"
  | "lowStockAlert"
  | "description"
  | "allowBackOrder"
  | "qrCode"
  | "imageUrl"
>;

/** "consumption" is parts used up on a job card; the others are recorded by staff. */
export type StockMovementType = "receipt" | "issue" | "consumption" | "adjustment";

export interface StockMovement {
  id: string;
  date: string; // ISO date
  itemId: string;
  type: StockMovementType;
  /** Signed: positive adds stock, negative removes it. */
  quantity: number;
  reference?: string;
  notes?: string;
  recordedBy: string;
}

export type NewStockMovement = Omit<StockMovement, "id" | "recordedBy">;

/** A movement as shown in the list, with the item name and running balance. */
export interface StockMovementRow extends StockMovement {
  itemName: string;
  balance: number;
}

/**
 * Calculates stock status based on quantity and lowStockAlert threshold:
 * - quantity <= 0 -> Out of Stock
 * - quantity <= lowStockAlert -> Low Stock
 * - otherwise -> In Stock
 */
export function getStockStatus(
  item: Pick<InventoryItem, "quantity" | "lowStockAlert">
): StockStatus {
  if (item.quantity <= 0) return "out-of-stock";
  if (item.quantity <= item.lowStockAlert) return "low-stock";
  return "in-stock";
}
