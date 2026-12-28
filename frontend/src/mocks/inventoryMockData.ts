import oilFilterImage from "../assets/images/oil-filter.jpg";
import type { InventoryItem, StockMovement } from "../types/inventory";

// Mock inventory data used until Spring Boot API integration

export const ITEM_CATEGORIES = [
  "Oil Change",
  "Consumables",
  "Brakes",
  "Electrical",
  "Tyres",
  "Spare Parts",
] as const;

const audit = {
  createdBy: "Kasun Perera",
  createdAt: "2026-12-16T09:00:00",
  updatedBy: "Nimali Fernando",
  updatedAt: "2026-12-17T14:30:00",
};

export const mockInventoryItems: InventoryItem[] = [
  { id: "IT-0010", name: "Tyres", partNumber: "FUSE-30A-030", category: "Tyres", price: 5000, quantity: 10, lowStockAlert: 15, lastAlertAt: "2026-12-21", audit },
  { id: "IT-0015", name: "Clutch cable", partNumber: "EOF-90915", category: "Spare Parts", price: 2500, quantity: 0, lowStockAlert: 10, lastAlertAt: "2026-12-24", audit },
  { id: "IT-0013", name: "Battery", partNumber: "BAT-12V-45A", category: "Electrical", price: 2500, quantity: 50, lowStockAlert: 10, audit },
  { id: "IT-0011", name: "Rubber grease", partNumber: "GRS-2KG-011", category: "Consumables", price: 2500, quantity: 25, lowStockAlert: 10, audit },
  { id: "IT-0019", name: "Bulb", partNumber: "RAD-AL-210", category: "Electrical", price: 2500, quantity: 12, lowStockAlert: 15, lastAlertAt: "2026-12-20", audit },
  { id: "IT-0017", name: "Brake pads", partNumber: "ALT-90A-002", category: "Brakes", price: 2500, quantity: 36, lowStockAlert: 10, audit },
  { id: "IT-0021", name: "Wire tape", partNumber: "RLY-12V-005", category: "Electrical", price: 2500, quantity: 4, lowStockAlert: 10, lastAlertAt: "2026-12-24", audit },
  { id: "IT-0023", name: "Spark plug set", partNumber: "SPK-NGK-04", category: "Electrical", price: 3200, quantity: 0, lowStockAlert: 12, lastAlertAt: "2026-12-23", audit },
  { id: "IT-0027", name: "Oil filter", partNumber: "OF-2024-X99", category: "Consumables", price: 5000, quantity: 3, lowStockAlert: 8, lastAlertAt: "2026-12-22", imageUrl: oilFilterImage, description: "High-efficiency oil filter for synthetic oil applications. Fits most 2020-2024 sedans.", audit },
  { id: "IT-0012", name: "Engine oil 5W-30", partNumber: "OIL-5W30-4L", category: "Oil Change", price: 7800, quantity: 62, lowStockAlert: 15, audit },
  { id: "IT-0014", name: "Air filter", partNumber: "AIR-17801-050", category: "Consumables", price: 2350, quantity: 22, lowStockAlert: 6, audit },
  { id: "IT-0016", name: "Coolant 4L", partNumber: "COO-SLLC-4L", category: "Consumables", price: 6400, quantity: 18, lowStockAlert: 5, audit },
  { id: "IT-0018", name: "Wiper blade set", partNumber: "WPR-2416-SET", category: "Spare Parts", price: 3400, quantity: 14, lowStockAlert: 4, audit },
  { id: "IT-0020", name: "Brake fluid DOT 4", partNumber: "FLD-DOT4-1L", category: "Brakes", price: 2600, quantity: 24, lowStockAlert: 8, audit },
  { id: "IT-0022", name: "Fan belt", partNumber: "BLT-6PK-1070", category: "Spare Parts", price: 4100, quantity: 11, lowStockAlert: 4, audit },
];

const KASUN = "Kasun Perera";
const NIMALI = "Nimali Fernando";

// Newest first. Balances are worked out from the current stock, not stored here.
export const mockStockMovements: StockMovement[] = [
  { id: "SM-0016", date: "2026-12-25", itemId: "IT-0017", type: "issue", quantity: -4, reference: "JC-0146", recordedBy: KASUN },
  { id: "SM-0015", date: "2026-12-24", itemId: "IT-0012", type: "receipt", quantity: 40, reference: "DN-0008", recordedBy: NIMALI },
  { id: "SM-0014", date: "2026-12-24", itemId: "IT-0027", type: "consumption", quantity: -1, reference: "JC-0145", recordedBy: KASUN },
  { id: "SM-0013", date: "2026-12-23", itemId: "IT-0013", type: "adjustment", quantity: -1, reference: "Stock count", recordedBy: NIMALI },
  { id: "SM-0012", date: "2026-12-22", itemId: "IT-0015", type: "issue", quantity: -2, reference: "JC-0141", recordedBy: KASUN },
  { id: "SM-0011", date: "2026-12-22", itemId: "IT-0011", type: "receipt", quantity: 25, reference: "DN-0007", recordedBy: NIMALI },
  { id: "SM-0010", date: "2026-12-21", itemId: "IT-0019", type: "issue", quantity: -2, reference: "JC-0139", recordedBy: KASUN },
  { id: "SM-0009", date: "2026-12-20", itemId: "IT-0021", type: "consumption", quantity: -3, reference: "JC-0138", recordedBy: KASUN },
  { id: "SM-0008", date: "2026-12-19", itemId: "IT-0023", type: "issue", quantity: -4, reference: "JC-0135", recordedBy: KASUN },
  { id: "SM-0007", date: "2026-12-18", itemId: "IT-0010", type: "issue", quantity: -4, reference: "JC-0135", recordedBy: KASUN },
  { id: "SM-0006", date: "2026-12-17", itemId: "IT-0014", type: "receipt", quantity: 15, reference: "DN-0006", recordedBy: NIMALI },
  { id: "SM-0005", date: "2026-12-15", itemId: "IT-0020", type: "adjustment", quantity: 2, reference: "Stock count", recordedBy: NIMALI },
  { id: "SM-0004", date: "2026-12-12", itemId: "IT-0016", type: "consumption", quantity: -2, reference: "JC-0112", recordedBy: KASUN },
  { id: "SM-0003", date: "2026-12-10", itemId: "IT-0013", type: "receipt", quantity: 20, reference: "DN-0005", recordedBy: NIMALI },
  { id: "SM-0002", date: "2026-12-08", itemId: "IT-0018", type: "issue", quantity: -1, reference: "JC-0112", recordedBy: KASUN },
  { id: "SM-0001", date: "2026-12-04", itemId: "IT-0022", type: "adjustment", quantity: -1, reference: "Damaged stock", recordedBy: NIMALI },
];

/** Supplier deliveries waiting to be received. */
export const mockDeliveryNotes = ["DN-0009", "DN-0010"];
