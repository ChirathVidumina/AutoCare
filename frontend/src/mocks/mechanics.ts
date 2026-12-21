export interface Mechanic {
  id: string;
  name: string;
  role: string;
}

export const mechanicsList: Mechanic[] = [
  { id: "MECH-001", name: "Niluka Jorge", role: "Hybrid & EV Technician" },
  { id: "MECH-002", name: "Chenal Diluk", role: "General Mechanic" },
  { id: "MECH-003", name: "Chamesha Asiti", role: "Diagnostics & Electrical Specialist" },
  { id: "MECH-004", name: "Dasun Perera", role: "Brake & Suspension Technician" },
];

export function getMechanicByName(name?: string): Mechanic | undefined {
  if (!name) return undefined;
  return mechanicsList.find((m) => m.name === name);
}