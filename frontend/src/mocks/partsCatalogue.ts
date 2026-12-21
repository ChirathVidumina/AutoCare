export type PartStockStatus = "in-stock" | "low-stock" | "out-of-stock";

export interface CataloguePart {
  partNo: string;
  name: string;
  category: string;
  unitPrice: number; // LKR
  stockQty: number;
  lowStockThreshold: number;
}

export const partsCatalogue: CataloguePart[] = [
  {
    partNo: "OIL-0W20-4L",
    name: "Engine oil 0W-20 (4L)",
    category: "Lubricants",
    unitPrice: 7800,
    stockQty: 18,
    lowStockThreshold: 5,
  },
  {
    partNo: "FIL-90915-YZZN1",
    name: "Oil filter (Toyota)",
    category: "Filters",
    unitPrice: 1450,
    stockQty: 24,
    lowStockThreshold: 6,
  },
  {
    partNo: "AIR-17801-21050",
    name: "Air filter (Aqua)",
    category: "Filters",
    unitPrice: 2350,
    stockQty: 11,
    lowStockThreshold: 4,
  },
  {
    partNo: "CAB-87139-52040",
    name: "Cabin A/C filter",
    category: "Filters",
    unitPrice: 1950,
    stockQty: 9,
    lowStockThreshold: 4,
  },
  {
    partNo: "BRK-04465-52260",
    name: "Front brake pads (set)",
    category: "Brakes",
    unitPrice: 8900,
    stockQty: 3,
    lowStockThreshold: 4,
  },
  {
    partNo: "FLD-DOT4-1L",
    name: "Brake fluid DOT 4 (1L)",
    category: "Fluids",
    unitPrice: 2600,
    stockQty: 14,
    lowStockThreshold: 5,
  },
  {
    partNo: "SPK-FK16R-A8",
    name: "Iridium spark plug",
    category: "Ignition",
    unitPrice: 3200,
    stockQty: 20,
    lowStockThreshold: 8,
  },
  {
    partNo: "COO-SLLC-4L",
    name: "Super Long Life Coolant (4L)",
    category: "Fluids",
    unitPrice: 6400,
    stockQty: 2,
    lowStockThreshold: 4,
  },
  {
    partNo: "WPR-24-16-SET",
    name: "Wiper blade set (24\" / 16\")",
    category: "Accessories",
    unitPrice: 3400,
    stockQty: 7,
    lowStockThreshold: 3,
  },
  {
    partNo: "BAT-S34B20R",
    name: "12V Auxiliary Battery (Hybrid)",
    category: "Electrical",
    unitPrice: 28500,
    stockQty: 0,
    lowStockThreshold: 2,
  },
];

export function getPartStockStatus(part: CataloguePart): PartStockStatus {
  if (part.stockQty <= 0) return "out-of-stock";
  if (part.stockQty <= part.lowStockThreshold) return "low-stock";
  return "in-stock";
}