export type LiveAssistTab = "waiting" | "active" | "completed";

export type LiveAssistStatus = "WAITING" | "ACTIVE" | "COMPLETED";

export interface RegisteredVehicleSummary {
  model: string;
  plateNumber: string;
}

export interface LiveAssistMechanic {
  id: string;
  name: string;
  specialty: string;
  jobsDone: number;
  availability: "Free" | "Busy";
}

export interface LiveAssistSession {
  id: string; // e.g., LAS-0007
  status: LiveAssistStatus;
  customerId: string; // e.g., CUS-0001
  customerName: string;
  phone: string;
  vehiclePlate: string;
  vehicleModel: string;
  registeredVehicles: RegisteredVehicleSummary[];
  locationLabel: string; // e.g., "Dehiwala"
  locationAddress: string; // e.g., "Galle Road, Dehiwala"
  latitude: number;
  longitude: number;
  requestedAt: string; // e.g., "11:54 AM"
  waitingMinutes: number;
  startedAt: string | null;
  endedAt: string | null;
  duration: string | null;
  elapsedSeconds: number;
  assignedMechanicId: string | null;
  assignedMechanicName: string | null;
  assignedByText: string | null; // e.g., "Assigned by Nimali on 16 Dec, 10:42"
  diagnosticNotes: string;
  convertedToJobCard: boolean;
}