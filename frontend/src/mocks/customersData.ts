import type { Customer, Vehicle } from "../types/operations";
import { getJobCardsByCustomer } from "./jobCardsData";

export const customers: Customer[] = [
  {
    id: "CUS-0001",
    type: "Registered",
    firstName: "Amila",
    lastName: "Ranathunga",
    phone: "+94771234567",
    email: "amila.r@gmail.com",
    street: "14 Temple Road",
    city: "Kandy",
    accountActive: true,
    archived: false,
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2025-03-02T09:00:00",
      updatedBy: "Amila Ranathunga",
      updatedAt: "2026-12-09T14:20:00",
    },
  },
  {
    id: "CUS-0002",
    type: "Walk-in",
    firstName: "Nuwan",
    lastName: "Chinthaka",
    phone: "+94714567821",
    email: "nuwan.c@gmail.com",
    street: "25 Maradana Road",
    city: "Colombo 10",
    archived: false,
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-11-02T10:15:00",
      updatedBy: "Nimali Fernando",
      updatedAt: "2026-12-10T11:30:00",
    },
  },
  {
    id: "CUS-0003",
    type: "Registered",
    firstName: "Anura",
    lastName: "Jayanatha",
    phone: "+94768892314",
    email: "anura.j@gmail.com",
    street: "56 Baseline Road",
    city: "Colombo 09",
    accountActive: true,
    archived: false,
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2025-09-30T11:00:00",
    },
  },
  {
    id: "CUS-0004",
    type: "Walk-in",
    firstName: "Yohan",
    lastName: "Thimira",
    phone: "+94703345590",
    email: "yohan.t@gmail.com",
    street: "18 Galle Road",
    city: "Dehiwala",
    archived: false,
    audit: {
      createdBy: "Nimali Fernando",
      createdAt: "2026-12-06T09:40:00",
    },
  },
  {
    id: "CUS-0005",
    type: "Registered",
    firstName: "Jagath",
    lastName: "Anura",
    phone: "+94752209187",
    email: "jagath.a@gmail.com",
    street: "88 Main Street",
    city: "Negombo",
    accountActive: true,
    archived: false,
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2025-05-14T13:20:00",
    },
  },
  {
    id: "CUS-0006",
    type: "Walk-in",
    firstName: "Mahesh",
    lastName: "Sandaru",
    phone: "+94779086643",
    email: "mahesh.s@gmail.com",
    street: "12 Flower Road",
    city: "Colombo 07",
    archived: false,
    audit: {
      createdBy: "Nimali Fernando",
      createdAt: "2026-11-28T15:10:00",
    },
  },
  {
    id: "CUS-0007",
    type: "Registered",
    firstName: "Dilani",
    lastName: "Jayasinghe",
    phone: "+94725610039",
    email: "dilani.j@gmail.com",
    street: "3 Station Road",
    city: "Panadura",
    accountActive: true,
    archived: false,
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-01-27T08:50:00",
    },
  },
  {
    id: "CUS-0008",
    type: "Walk-in",
    firstName: "Tharindu",
    lastName: "Silva",
    phone: "+94781174452",
    email: "tharindu.s@gmail.com",
    street: "45 Galle Road",
    city: "Moratuwa",
    archived: false,
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-12-15T09:10:00",
    },
  },
];

export const vehicles: Vehicle[] = [
  {
    id: "VEH-0001",
    customerId: "CUS-0001",
    plateNo: "WP CAB-4521",
    make: "Toyota",
    model: "Aqua",
    year: 2018,
    engineType: "1.5L Hybrid",
    vin: "NHP10-6781234",
    fuelType: "Hybrid",
    transmission: "Auto",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2025-03-02T09:05:00",
      updatedBy: "Amila Ranathunga",
      updatedAt: "2026-12-09T14:20:00",
    },
  },
  {
    id: "VEH-0002",
    customerId: "CUS-0001",
    plateNo: "CP KX-7712",
    make: "Honda",
    model: "Vezel",
    year: 2015,
    engineType: "1.5L i-VTEC",
    fuelType: "Petrol",
    transmission: "Auto",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2025-08-12T10:00:00",
    },
  },
  {
    id: "VEH-0003",
    customerId: "CUS-0002",
    plateNo: "WP KA-3390",
    make: "Suzuki",
    model: "Wagon R",
    year: 2012,
    engineType: "660cc Petrol",
    fuelType: "Petrol",
    transmission: "Manual",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-11-02T10:15:00",
    },
  },
  {
    id: "VEH-0004",
    customerId: "CUS-0003",
    plateNo: "WP CAR-2290",
    make: "Toyota",
    model: "Premio",
    year: 2016,
    engineType: "1.5L Petrol",
    fuelType: "Petrol",
    transmission: "Auto",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2025-09-30T11:05:00",
    },
  },
  {
    id: "VEH-0005",
    customerId: "CUS-0004",
    plateNo: "WP KP-3345",
    make: "Nissan",
    model: "Leaf",
    year: 2018,
    engineType: "Electric 40kWh",
    fuelType: "Electric",
    transmission: "Auto",
    audit: {
      createdBy: "Nimali Fernando",
      createdAt: "2026-12-06T09:42:00",
    },
  },
  {
    id: "VEH-0006",
    customerId: "CUS-0005",
    plateNo: "WP CAE-5520",
    make: "Mitsubishi",
    model: "Montero",
    year: 2012,
    engineType: "3.2L Diesel",
    fuelType: "Diesel",
    transmission: "Auto",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2025-05-14T13:25:00",
    },
  },
  {
    id: "VEH-0007",
    customerId: "CUS-0005",
    plateNo: "WP CAD-1190",
    make: "Suzuki",
    model: "Wagon R",
    year: 2019,
    engineType: "660cc Hybrid",
    fuelType: "Hybrid",
    transmission: "Auto",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2025-06-10T11:00:00",
    },
  },
  {
    id: "VEH-0008",
    customerId: "CUS-0005",
    plateNo: "CP CBH-7788",
    make: "Honda",
    model: "Vezel",
    year: 2017,
    engineType: "1.5L Hybrid",
    fuelType: "Hybrid",
    transmission: "Auto",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-02-18T14:30:00",
    },
  },
  {
    id: "VEH-0009",
    customerId: "CUS-0006",
    plateNo: "WP CAA-9090",
    make: "Toyota",
    model: "Premio",
    year: 2016,
    engineType: "1.5L Petrol",
    fuelType: "Petrol",
    transmission: "Auto",
    audit: {
      createdBy: "Nimali Fernando",
      createdAt: "2026-11-28T15:12:00",
    },
  },
  {
    id: "VEH-0010",
    customerId: "CUS-0007",
    plateNo: "WP CBB-7781",
    make: "Honda",
    model: "Fit",
    year: 2015,
    engineType: "1.5L Hybrid",
    fuelType: "Hybrid",
    transmission: "Auto",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-01-27T08:55:00",
    },
  },
  {
    id: "VEH-0011",
    customerId: "CUS-0008",
    plateNo: "WP CBA-4521",
    make: "Toyota",
    model: "Axio",
    year: 2015,
    engineType: "1.5L Hybrid",
    fuelType: "Hybrid",
    transmission: "Auto",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-12-15T09:12:00",
    },
  },
];

// ----- Normalization helpers -----

function normalizePhone(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.startsWith("94") && digits.length === 11) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 10) return `+94${digits.slice(1)}`;
  if (digits.startsWith("7") && digits.length === 9) return `+94${digits}`;
  return phone.replace(/\s+/g, "");
}

function normalizePlate(plate: string): string {
  return plate.replace(/\s+/g, "").toUpperCase();
}

function normalizeVin(vin: string): string {
  return vin.replace(/\s+/g, "").toUpperCase();
}

// ----- Lookups -----

export function getCustomerById(id: string | undefined): Customer | undefined {
  return customers.find((c) => c.id === id);
}

export function getVehiclesByCustomer(customerId: string): Vehicle[] {
  return vehicles.filter((v) => v.customerId === customerId);
}

export function getVehicleById(id: string | undefined): Vehicle | undefined {
  return vehicles.find((v) => v.id === id);
}

export function findCustomerByPhone(phone: string, exceptId?: string): Customer | undefined {
  const target = normalizePhone(phone);
  if (!target) return undefined;
  return customers.find(
    (c) => c.id !== exceptId && normalizePhone(c.phone) === target
  );
}

export function findVehicleByPlate(plate: string, exceptId?: string): Vehicle | undefined {
  const target = normalizePlate(plate);
  if (!target) return undefined;
  return vehicles.find(
    (v) => v.id !== exceptId && normalizePlate(v.plateNo) === target
  );
}

export function findVehicleByVin(vin: string, exceptId?: string): Vehicle | undefined {
  const target = normalizeVin(vin);
  if (!target) return undefined;
  return vehicles.find(
    (v) => v.id !== exceptId && v.vin !== undefined && normalizeVin(v.vin) === target
  );
}

export function isPhoneTaken(phone: string, exceptId?: string): boolean {
  return findCustomerByPhone(phone, exceptId) !== undefined;
}

export function isPlateTaken(plate: string, exceptId?: string): boolean {
  return findVehicleByPlate(plate, exceptId) !== undefined;
}

export function isVinTaken(vin: string, exceptId?: string): boolean {
  return findVehicleByVin(vin, exceptId) !== undefined;
}

// ----- ID generators -----

export function nextCustomerId(): string {
  const highest = Math.max(
    0,
    ...customers.map((c) => Number(c.id.replace("CUS-", "")) || 0)
  );
  return `CUS-${String(highest + 1).padStart(4, "0")}`;
}

export function nextVehicleId(): string {
  const highest = Math.max(
    0,
    ...vehicles.map((v) => Number(v.id.replace("VEH-", "")) || 0)
  );
  return `VEH-${String(highest + 1).padStart(4, "0")}`;
}

/**
 * Returns false when the customer has any job card that is Open, In progress,
 * or Completed (not yet invoiced).
 */
export function canArchiveCustomer(customerId: string): boolean {
  const jobs = getJobCardsByCustomer(customerId);
  return !jobs.some(
    (j) =>
      j.status === "Open" ||
      j.status === "In progress" ||
      j.status === "Completed"
  );
}

// ----- TEMPORARY in-memory mutations (replaced by API calls later) -----

export function addCustomer(customer: Customer, newVehicles: Vehicle[] = []): void {
  customers.unshift(customer);
  for (const v of newVehicles) {
    vehicles.push(v);
  }
}

export function updateCustomer(updated: Customer): void {
  const index = customers.findIndex((c) => c.id === updated.id);
  if (index !== -1) {
    customers[index] = updated;
  }
}

export function archiveCustomer(customerId: string): boolean {
  if (!canArchiveCustomer(customerId)) return false;
  const target = customers.find((c) => c.id === customerId);
  if (!target) return false;
  target.archived = true;
  return true;
}

export function addVehicle(vehicle: Vehicle): void {
  vehicles.push(vehicle);
}

export function updateVehicle(updated: Vehicle): void {
  const index = vehicles.findIndex((v) => v.id === updated.id);
  if (index !== -1) {
    vehicles[index] = updated;
  }
}