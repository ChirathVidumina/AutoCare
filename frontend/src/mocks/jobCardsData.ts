import { SERVICE_CHARGE, VAT_RATE } from "../constants/operations";
import type {
  JobCard,
  JobCardTotals,
} from "../types/operations";

const round2 = (value: number) => Math.round(value * 100) / 100;

/**
 * Calculates money values from tasks and parts:
 * subtotal = labour + parts
 * vat = 18% of (subtotal + serviceCharge), rounded to 2 decimals
 * grandTotal = subtotal + serviceCharge + vat
 */
export function getJobCardTotals(job: Pick<JobCard, "tasks" | "parts">): JobCardTotals {
  const labour = round2(job.tasks.reduce((sum, task) => sum + task.labourCost, 0));
  const parts = round2(job.parts.reduce((sum, part) => sum + part.qty * part.unitPrice, 0));
  const subtotal = round2(labour + parts);
  const serviceCharge = SERVICE_CHARGE;
  const vat = round2((subtotal + serviceCharge) * VAT_RATE);
  const grandTotal = round2(subtotal + serviceCharge + vat);

  return { labour, parts, subtotal, serviceCharge, vat, grandTotal };
}

export const jobCards: JobCard[] = [
  {
    id: "JC-0146",
    customerId: "CUS-0001",
    vehicleId: "VEH-0001",
    status: "In progress",
    priority: "High",
    issue:
      "Hybrid warning light comes on after 20 minutes of driving. Customer also wants the regular 80,000 km service and wheel alignment.",
    notes: "Check hybrid battery cooling fan first. Customer is waiting until 1 pm.",
    mileageKm: 84210,
    fuelLevel: 72,
    leadMechanic: "Niluka Jorge",
    leadAssignedBy: "Kasun Perera",
    leadAssignedAt: "2026-12-18T09:35:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-001",
        name: "Full Service",
        mechanic: "Niluka Jorge",
        estHours: 2.5,
        actualHours: 2.5,
        labourCost: 18500,
        status: "Completed",
      },
      {
        id: "T-2",
        serviceId: "SRV-002",
        name: "Wheel Alignment",
        mechanic: "Chenal Diluk",
        estHours: 0.7,
        actualHours: 0.7,
        labourCost: 4500,
        status: "Completed",
      },
      {
        id: "T-3",
        serviceId: "SRV-003",
        name: "Hybrid Battery Health Check",
        mechanic: "Chamesha Asiti",
        estHours: 1.5,
        labourCost: 12500,
        status: "In progress",
      },
    ],
    parts: [
      { partNo: "OIL-0W20-4L", name: "Engine oil 0W-20 (4L)", qty: 1, unitPrice: 7800 },
      { partNo: "FIL-90915-YZZN1", name: "Oil filter (Toyota)", qty: 1, unitPrice: 1450 },
      { partNo: "AIR-17801-21050", name: "Air filter (Aqua)", qty: 1, unitPrice: 2350 },
    ],
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-12-18T09:30:00",
      updatedBy: "Niluka Jorge",
      updatedAt: "2026-12-18T11:20:00",
    },
  },
  {
    id: "JC-0145",
    customerId: "CUS-0007",
    vehicleId: "VEH-0010",
    status: "Open",
    priority: "Normal",
    issue: "Brake pedal feels spongy; inspect pads and flush brake fluid.",
    notes: "",
    mileageKm: 62400,
    fuelLevel: 55,
    leadMechanic: "Chenal Diluk",
    leadAssignedBy: "Kasun Perera",
    leadAssignedAt: "2026-12-18T10:15:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-004",
        name: "Brake Fluid Flush",
        mechanic: "Chenal Diluk",
        estHours: 0.75,
        labourCost: 5500,
        status: "Pending",
      },
    ],
    parts: [],
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-12-18T10:10:00",
    },
  },
  {
    id: "JC-0144",
    customerId: "CUS-0004",
    vehicleId: "VEH-0005",
    status: "Open",
    priority: "Normal",
    issue: "Battery range has dropped and cabin A/C is warm.",
    notes: "Run battery health scan before A/C work.",
    mileageKm: 54100,
    fuelLevel: 80,
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-003",
        name: "Hybrid Battery Health Check",
        estHours: 1.5,
        labourCost: 12500,
        status: "Pending",
      },
      {
        id: "T-2",
        serviceId: "SRV-006",
        name: "A/C Gas Refill",
        estHours: 1,
        labourCost: 8500,
        status: "Pending",
      },
    ],
    parts: [],
    audit: {
      createdBy: "Nimali Fernando",
      createdAt: "2026-12-17T09:05:00",
    },
  },
  {
    id: "JC-0143",
    customerId: "CUS-0008",
    vehicleId: "VEH-0011",
    status: "In progress",
    priority: "High",
    issue: "Engine idles rough and vibrates at traffic lights. Regular service due.",
    notes: "Customer needs vehicle by 5 pm.",
    mileageKm: 96250,
    fuelLevel: 50,
    leadMechanic: "Niluka Jorge",
    leadAssignedBy: "Kasun Perera",
    leadAssignedAt: "2026-12-15T09:25:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-005",
        name: "Engine Oil & Filter Change",
        mechanic: "Niluka Jorge",
        estHours: 0.75,
        actualHours: 0.75,
        labourCost: 9500,
        status: "Completed",
      },
      {
        id: "T-2",
        serviceId: "SRV-001",
        name: "Full Service",
        mechanic: "Niluka Jorge",
        estHours: 2.5,
        actualHours: 1.5,
        labourCost: 18500,
        status: "In progress",
      },
    ],
    parts: [
      { partNo: "OIL-0W20-4L", name: "Engine oil 0W-20 (4L)", qty: 1, unitPrice: 7800 },
    ],
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-12-15T09:20:00",
      updatedBy: "Niluka Jorge",
      updatedAt: "2026-12-15T14:00:00",
    },
  },
  {
    id: "JC-0142",
    customerId: "CUS-0005",
    vehicleId: "VEH-0008",
    status: "Completed",
    priority: "Low",
    issue: "Steering pulls slightly left at highway speed.",
    notes: "",
    mileageKm: 76900,
    fuelLevel: 60,
    leadMechanic: "Chenal Diluk",
    leadAssignedBy: "Kasun Perera",
    leadAssignedAt: "2026-12-14T10:50:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-002",
        name: "Wheel Alignment",
        mechanic: "Chenal Diluk",
        estHours: 0.75,
        actualHours: 0.75,
        labourCost: 4500,
        status: "Completed",
      },
      {
        id: "T-2",
        serviceId: "SRV-005",
        name: "Engine Oil & Filter Change",
        mechanic: "Chenal Diluk",
        estHours: 0.75,
        actualHours: 0.75,
        labourCost: 9500,
        status: "Completed",
      },
    ],
    parts: [],
    completedAt: "2026-12-14T15:30:00",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-12-14T10:45:00",
      updatedBy: "Chenal Diluk",
      updatedAt: "2026-12-14T15:30:00",
    },
  },
  {
    id: "JC-0141",
    customerId: "CUS-0006",
    vehicleId: "VEH-0009",
    status: "Invoiced",
    priority: "Normal",
    issue: "Scheduled 100,000 km full service and A/C check.",
    notes: "",
    mileageKm: 102300,
    fuelLevel: 65,
    leadMechanic: "Chamesha Asiti",
    leadAssignedBy: "Nimali Fernando",
    leadAssignedAt: "2026-12-12T08:45:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-001",
        name: "Full Service",
        mechanic: "Chamesha Asiti",
        estHours: 2.5,
        actualHours: 2.5,
        labourCost: 18500,
        status: "Completed",
      },
      {
        id: "T-2",
        serviceId: "SRV-006",
        name: "A/C Gas Refill",
        mechanic: "Chamesha Asiti",
        estHours: 1,
        actualHours: 1,
        labourCost: 8500,
        status: "Completed",
      },
    ],
    parts: [],
    completedAt: "2026-12-12T13:15:00",
    audit: {
      createdBy: "Nimali Fernando",
      createdAt: "2026-12-12T08:30:00",
      updatedBy: "Chamesha Asiti",
      updatedAt: "2026-12-12T13:15:00",
    },
  },
  {
    id: "JC-0140",
    customerId: "CUS-0005",
    vehicleId: "VEH-0006",
    status: "Cancelled",
    priority: "Normal",
    issue: "Engine hesitates when accelerating.",
    notes: "Customer rescheduled for next month.",
    mileageKm: 158300,
    fuelLevel: 35,
    leadMechanic: "Niluka Jorge",
    leadAssignedBy: "Kasun Perera",
    leadAssignedAt: "2026-12-11T15:15:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-004",
        name: "Brake Fluid Flush",
        mechanic: "Niluka Jorge",
        estHours: 0.75,
        labourCost: 5500,
        status: "Pending",
      },
    ],
    parts: [],
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-12-11T15:10:00",
      updatedBy: "Kasun Perera",
      updatedAt: "2026-12-11T16:00:00",
    },
  },
  {
    id: "JC-0139",
    customerId: "CUS-0001",
    vehicleId: "VEH-0002",
    status: "In progress",
    priority: "Normal",
    issue: "A/C cooling weak in city traffic.",
    notes: "",
    mileageKm: 71400,
    fuelLevel: 45,
    leadMechanic: "Chamesha Asiti",
    leadAssignedBy: "Kasun Perera",
    leadAssignedAt: "2026-12-10T10:05:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-006",
        name: "A/C Gas Refill",
        mechanic: "Chamesha Asiti",
        estHours: 1,
        labourCost: 8500,
        status: "In progress",
      },
    ],
    parts: [],
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-12-10T10:00:00",
    },
  },
  {
    id: "JC-0138",
    customerId: "CUS-0002",
    vehicleId: "VEH-0003",
    status: "Invoiced",
    priority: "Normal",
    issue: "Annual full service.",
    notes: "",
    mileageKm: 64200,
    fuelLevel: 70,
    leadMechanic: "Chenal Diluk",
    leadAssignedBy: "Kasun Perera",
    leadAssignedAt: "2026-12-12T09:10:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-001",
        name: "Full Service",
        mechanic: "Chenal Diluk",
        estHours: 2.5,
        actualHours: 2.5,
        labourCost: 12500,
        status: "Completed",
      },
    ],
    parts: [],
    completedAt: "2026-12-12T12:00:00",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-12-12T09:00:00",
      updatedBy: "Chenal Diluk",
      updatedAt: "2026-12-12T12:00:00",
    },
  },
  {
    id: "JC-0135",
    customerId: "CUS-0003",
    vehicleId: "VEH-0004",
    status: "Invoiced",
    priority: "Normal",
    issue: "A/C compressor noisy and needs gas refill.",
    notes: "",
    mileageKm: 88900,
    fuelLevel: 50,
    leadMechanic: "Chamesha Asiti",
    leadAssignedBy: "Kasun Perera",
    leadAssignedAt: "2026-12-10T09:00:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-006",
        name: "A/C Gas Refill",
        mechanic: "Chamesha Asiti",
        estHours: 1,
        actualHours: 1.2,
        labourCost: 8500,
        status: "Completed",
      },
    ],
    parts: [],
    completedAt: "2026-12-10T11:30:00",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-12-10T08:45:00",
    },
  },
  {
    id: "JC-0112",
    customerId: "CUS-0002",
    vehicleId: "VEH-0003",
    status: "Invoiced",
    priority: "Low",
    issue: "Engine oil and filter change.",
    notes: "",
    mileageKm: 59800,
    fuelLevel: 60,
    leadMechanic: "Chenal Diluk",
    leadAssignedBy: "Kasun Perera",
    leadAssignedAt: "2026-11-02T10:30:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-005",
        name: "Engine Oil & Filter Change",
        mechanic: "Chenal Diluk",
        estHours: 0.75,
        actualHours: 0.75,
        labourCost: 8500,
        status: "Completed",
      },
    ],
    parts: [],
    completedAt: "2026-11-02T11:45:00",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-11-02T10:20:00",
    },
  },
  {
    id: "JC-0098",
    customerId: "CUS-0001",
    vehicleId: "VEH-0002",
    status: "Completed",
    priority: "Normal",
    issue: "Routine engine oil and filter replacement.",
    notes: "",
    mileageKm: 66200,
    fuelLevel: 75,
    leadMechanic: "Niluka Jorge",
    leadAssignedBy: "Kasun Perera",
    leadAssignedAt: "2026-08-20T09:15:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-005",
        name: "Engine Oil & Filter Change",
        mechanic: "Niluka Jorge",
        estHours: 0.75,
        actualHours: 0.75,
        labourCost: 9500,
        status: "Completed",
      },
    ],
    parts: [],
    completedAt: "2026-08-20T10:30:00",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-08-20T09:00:00",
    },
  },
  {
    id: "JC-0061",
    customerId: "CUS-0001",
    vehicleId: "VEH-0001",
    status: "Invoiced",
    priority: "Normal",
    issue: "Periodic hybrid battery health inspection.",
    notes: "",
    mileageKm: 78500,
    fuelLevel: 80,
    leadMechanic: "Chamesha Asiti",
    leadAssignedBy: "Kasun Perera",
    leadAssignedAt: "2026-05-05T11:10:00",
    tasks: [
      {
        id: "T-1",
        serviceId: "SRV-003",
        name: "Hybrid Battery Health Check",
        mechanic: "Chamesha Asiti",
        estHours: 1.5,
        actualHours: 1.5,
        labourCost: 12500,
        status: "Completed",
      },
    ],
    parts: [],
    completedAt: "2026-05-05T13:00:00",
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-05-05T11:00:00",
    },
  },
  {
    id: "JC-0012",
    customerId: "CUS-0001",
    vehicleId: "VEH-0001",
    status: "Cancelled",
    priority: "Low",
    issue: "Front brake pad replacement.",
    notes: "Customer postponed after inspection.",
    mileageKm: 74100,
    fuelLevel: 65,
    tasks: [
      {
        id: "T-1",
        name: "Brake Pad Replacement (Front)",
        estHours: 1,
        labourCost: 6500,
        status: "Pending",
      },
    ],
    parts: [],
    audit: {
      createdBy: "Kasun Perera",
      createdAt: "2026-01-18T14:00:00",
    },
  },
];

export function getJobCardById(id: string | undefined): JobCard | undefined {
  return jobCards.find((j) => j.id === id);
}

export function getJobCardsByCustomer(customerId: string): JobCard[] {
  return jobCards
    .filter((j) => j.customerId === customerId)
    .sort((a, b) => b.audit.createdAt.localeCompare(a.audit.createdAt));
}

export function getJobCardsByVehicle(vehicleId: string): JobCard[] {
  return jobCards
    .filter((j) => j.vehicleId === vehicleId)
    .sort((a, b) => b.audit.createdAt.localeCompare(a.audit.createdAt));
}

/** Next free job card number, e.g. "JC-0147". */
export function nextJobCardId(): string {
  const highest = Math.max(
    0,
    ...jobCards.map((j) => Number(j.id.replace("JC-", "")) || 0)
  );
  return `JC-${String(highest + 1).padStart(4, "0")}`;
}

/**
 * TEMPORARY: in-memory mutations until Spring Boot API integration.
 */
export function addJobCard(job: JobCard): void {
  jobCards.unshift(job);
}

export function updateJobCard(updated: JobCard): void {
  const index = jobCards.findIndex((j) => j.id === updated.id);
  if (index !== -1) {
    jobCards[index] = updated;
  }
}