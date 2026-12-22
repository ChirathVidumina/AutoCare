/**
 * Inventory Types for AutoCare (M5 Module)
 * Stock status, items, and form data.
 */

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
}

/**
 * Calculates stock status based on quantity and lowStockAlert threshold:
 * - quantity <= 0 -> Out of Stock
 * - quantity <= lowStockAlert -> Low Stock
 * - otherwise -> In Stock
 */
export function getStockStatus(item: InventoryItem): StockStatus {
  if (item.quantity <= 0) return "out-of-stock";
  if (item.quantity <= item.lowStockAlert) return "low-stock";
  return "in-stock";
}
