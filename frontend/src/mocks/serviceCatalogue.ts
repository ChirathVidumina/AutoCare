export interface CatalogueService {
  id: string;
  name: string;
  labourCost: number; // LKR
  durationMin: number; // minutes
}

export const serviceCatalogue: CatalogueService[] = [
  { id: "SRV-001", name: "Full Service", labourCost: 18500, durationMin: 150 },
  { id: "SRV-002", name: "Wheel Alignment", labourCost: 4500, durationMin: 45 },
  { id: "SRV-003", name: "Hybrid Battery Health Check", labourCost: 12500, durationMin: 90 },
  { id: "SRV-004", name: "Brake Fluid Flush", labourCost: 5500, durationMin: 45 },
  { id: "SRV-005", name: "Engine Oil & Filter Change", labourCost: 9500, durationMin: 45 },
  { id: "SRV-006", name: "A/C Gas Refill", labourCost: 8500, durationMin: 60 },
];

export function minutesToHours(minutes: number): number {
  return Math.round((minutes / 60) * 100) / 100;
}

export function getCatalogueServiceById(id: string): CatalogueService | undefined {
  return serviceCatalogue.find((s) => s.id === id);
}