import type {
  LiveAssistMechanic,
  LiveAssistSession,
} from "../types/liveAssist";

export const LIVE_ASSIST_MECHANICS: LiveAssistMechanic[] = [
  {
    id: "MEC-0001",
    name: "Ruwan Jayasinghe",
    specialty: "Electrical",
    jobsDone: 142,
    availability: "Free",
  },
  {
    id: "MEC-0002",
    name: "Kasun Perera",
    specialty: "Engine & Transmission",
    jobsDone: 198,
    availability: "Free",
  },
  {
    id: "MEC-0003",
    name: "Nuwan Bandara",
    specialty: "Brakes & Suspension",
    jobsDone: 115,
    availability: "Busy",
  },
];

const initialSessions: LiveAssistSession[] = [
  // Waiting sessions (A03.01)
  {
    id: "LAS-0007",
    status: "WAITING",
    customerId: "CUS-0001",
    customerName: "Amila Ranathunga",
    phone: "+94 77 123 4567",
    vehiclePlate: "CAB-4827",
    vehicleModel: "Toyota Corolla",
    registeredVehicles: [
      { model: "Toyota Aqua", plateNumber: "WP CAB-4521" },
      { model: "Honda Vezel", plateNumber: "CP KX-7712" },
    ],
    locationLabel: "Dehiwala",
    locationAddress: "Galle Road, Dehiwala",
    latitude: 6.8511,
    longitude: 79.8653,
    requestedAt: "11:54 AM",
    waitingMinutes: 4,
    startedAt: null,
    endedAt: null,
    duration: null,
    elapsedSeconds: 0,
    assignedMechanicId: null,
    assignedMechanicName: null,
    assignedByText: null,
    diagnosticNotes: "",
    convertedToJobCard: false,
  },
  {
    id: "LAS-0008",
    status: "WAITING",
    customerId: "CUS-0002",
    customerName: "Dilini Fernando",
    phone: "+94 71 456 7890",
    vehiclePlate: "CAA-7019",
    vehicleModel: "Suzuki Swift",
    registeredVehicles: [
      { model: "Suzuki Swift", plateNumber: "WP CAA-7019" },
    ],
    locationLabel: "Nugegoda",
    locationAddress: "High Level Road, Nugegoda",
    latitude: 6.8721,
    longitude: 79.8891,
    requestedAt: "11:56 AM",
    waitingMinutes: 2,
    startedAt: null,
    endedAt: null,
    duration: null,
    elapsedSeconds: 0,
    assignedMechanicId: null,
    assignedMechanicName: null,
    assignedByText: null,
    diagnosticNotes: "",
    convertedToJobCard: false,
  },
  {
    id: "LAS-0009",
    status: "WAITING",
    customerId: "CUS-0003",
    customerName: "Mohamed Imran",
    phone: "+94 72 222 3344",
    vehiclePlate: "CBE-2634",
    vehicleModel: "Honda Fit",
    registeredVehicles: [
      { model: "Honda Fit", plateNumber: "WP CBE-2634" },
    ],
    locationLabel: "Kotahena",
    locationAddress: "George R. De Silva Mawatha, Kotahena",
    latitude: 6.9428,
    longitude: 79.8614,
    requestedAt: "11:57 AM",
    waitingMinutes: 1,
    startedAt: null,
    endedAt: null,
    duration: null,
    elapsedSeconds: 0,
    assignedMechanicId: null,
    assignedMechanicName: null,
    assignedByText: null,
    diagnosticNotes: "",
    convertedToJobCard: false,
  },

  // Active session (A03.02 Active + A03.04 Session)
  {
    id: "LAS-0087",
    status: "ACTIVE",
    customerId: "CUS-0001",
    customerName: "Amila Ranathunga",
    phone: "+94 77 123 4567",
    vehiclePlate: "CAB-4827",
    vehicleModel: "Toyota Corolla",
    registeredVehicles: [
      { model: "Toyota Aqua", plateNumber: "WP CAB-4521" },
      { model: "Honda Vezel", plateNumber: "CP KX-7712" },
    ],
    locationLabel: "Dehiwala",
    locationAddress: "Galle Road, Dehiwala",
    latitude: 6.8511,
    longitude: 79.8653,
    requestedAt: "11:54 AM",
    waitingMinutes: 0,
    startedAt: "11:59 AM",
    endedAt: null,
    duration: null,
    elapsedSeconds: 402, // 06:42
    assignedMechanicId: "MEC-0001",
    assignedMechanicName: "Ruwan Jayasinghe",
    assignedByText: "Assigned by Nimali on 16 Dec, 10:42",
    diagnosticNotes: "",
    convertedToJobCard: false,
  },

  // Completed sessions (A03.02 Completed)
  {
    id: "LAS-0004",
    status: "COMPLETED",
    customerId: "CUS-0001",
    customerName: "Amila Ranathunga",
    phone: "+94 77 123 4567",
    vehiclePlate: "CAB-4827",
    vehicleModel: "Toyota Corolla",
    registeredVehicles: [
      { model: "Toyota Aqua", plateNumber: "WP CAB-4521" },
    ],
    locationLabel: "Dehiwala",
    locationAddress: "Galle Road, Dehiwala",
    latitude: 6.8511,
    longitude: 79.8653,
    requestedAt: "09:10 AM",
    waitingMinutes: 0,
    startedAt: null,
    endedAt: null,
    duration: null,
    elapsedSeconds: 0,
    assignedMechanicId: null,
    assignedMechanicName: null,
    assignedByText: null,
    diagnosticNotes: "Battery terminal corrosion cleaned remotely.",
    convertedToJobCard: true,
  },
  {
    id: "LAS-0005",
    status: "COMPLETED",
    customerId: "CUS-0002",
    customerName: "Dilini Fernando",
    phone: "+94 71 456 7890",
    vehiclePlate: "CAA-7019",
    vehicleModel: "Suzuki Swift",
    registeredVehicles: [
      { model: "Suzuki Swift", plateNumber: "WP CAA-7019" },
    ],
    locationLabel: "Nugegoda",
    locationAddress: "High Level Road, Nugegoda",
    latitude: 6.8721,
    longitude: 79.8891,
    requestedAt: "09:40 AM",
    waitingMinutes: 0,
    startedAt: null,
    endedAt: null,
    duration: null,
    elapsedSeconds: 0,
    assignedMechanicId: null,
    assignedMechanicName: null,
    assignedByText: null,
    diagnosticNotes: "Guided customer on spare wheel swap.",
    convertedToJobCard: false,
  },
  {
    id: "LAS-0006",
    status: "COMPLETED",
    customerId: "CUS-0003",
    customerName: "Mohamed Imran",
    phone: "+94 72 222 3344",
    vehiclePlate: "CBE-2634",
    vehicleModel: "Honda Fit",
    registeredVehicles: [
      { model: "Honda Fit", plateNumber: "WP CBE-2634" },
    ],
    locationLabel: "Kotahena",
    locationAddress: "George R. De Silva Mawatha, Kotahena",
    latitude: 6.9428,
    longitude: 79.8614,
    requestedAt: "10:15 AM",
    waitingMinutes: 0,
    startedAt: null,
    endedAt: null,
    duration: null,
    elapsedSeconds: 0,
    assignedMechanicId: null,
    assignedMechanicName: null,
    assignedByText: null,
    diagnosticNotes: "Coolant leak confirmed; towed to service centre.",
    convertedToJobCard: true,
  },
];

let sessionsStore: LiveAssistSession[] = [...initialSessions];
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Colombo",
  });
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export const liveAssistMockStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot(): LiveAssistSession[] {
    return sessionsStore;
  },

  getSessionById(id: string): LiveAssistSession | undefined {
    return sessionsStore.find((s) => s.id === id);
  },

  acceptSession(id: string): LiveAssistSession | undefined {
    const startedAt = formatTimeNow();
    sessionsStore = sessionsStore.map((session) =>
      session.id === id
        ? {
            ...session,
            status: "ACTIVE",
            startedAt,
            waitingMinutes: 0,
          }
        : session
    );
    notify();
    return sessionsStore.find((s) => s.id === id);
  },

  saveDiagnosticNotes(id: string, notes: string): void {
    sessionsStore = sessionsStore.map((session) =>
      session.id === id ? { ...session, diagnosticNotes: notes } : session
    );
    notify();
  },

  assignMechanic(
    id: string,
    mechanicId: string,
    assignedByName: string
  ): void {
    const mechanic = LIVE_ASSIST_MECHANICS.find((m) => m.id === mechanicId);
    if (!mechanic) return;

    const now = new Date();
    const datePart = now.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      timeZone: "Asia/Colombo",
    });
    const timePart = now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Colombo",
    });
    const firstName = assignedByName.split(" ")[0] || "Staff";

    sessionsStore = sessionsStore.map((session) =>
      session.id === id
        ? {
            ...session,
            assignedMechanicId: mechanic.id,
            assignedMechanicName: mechanic.name,
            assignedByText: `Assigned by ${firstName} on ${datePart}, ${timePart}`,
          }
        : session
    );
    notify();
  },

  markConvertedToJobCard(id: string): void {
    sessionsStore = sessionsStore.map((session) =>
      session.id === id ? { ...session, convertedToJobCard: true } : session
    );
    notify();
  },

  endSession(id: string, finalElapsedSeconds: number): void {
    const endedAt = formatTimeNow();
    const duration = formatDuration(finalElapsedSeconds);
    sessionsStore = sessionsStore.map((session) =>
      session.id === id
        ? {
            ...session,
            status: "COMPLETED",
            endedAt,
            duration,
            elapsedSeconds: finalElapsedSeconds,
          }
        : session
    );
    notify();
  },
};