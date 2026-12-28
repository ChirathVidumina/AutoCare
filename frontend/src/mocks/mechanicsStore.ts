import type {
  CompletedWork,
  Mechanic,
  MechanicAssignment,
  MechanicFormData,
} from "../types/mechanic";
import { toISODateString } from "../utils/date";
import { mockAssignments, mockCompletedWork, mockMechanics } from "./mechanicsMockData";

/**
 * In-memory mechanics shared by the mechanics pages until the API is ready.
 * Replace these functions with service calls when the backend lands.
 */

const MOCK_LOGGED_IN_STAFF = "Kasun Perera";

export interface MechanicsSnapshot {
  /** Every mechanic, archived ones included. */
  mechanics: Mechanic[];
  assignments: MechanicAssignment[];
  completedWork: CompletedWork[];
}

let snapshot: MechanicsSnapshot = {
  mechanics: mockMechanics,
  assignments: mockAssignments,
  completedWork: mockCompletedWork,
};

const listeners = new Set<() => void>();

function updateMechanics(mechanics: Mechanic[]) {
  snapshot = { ...snapshot, mechanics };
  listeners.forEach((listener) => listener());
}

export function subscribeToMechanics(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getMechanicsSnapshot(): MechanicsSnapshot {
  return snapshot;
}

function nowIso(): string {
  const now = new Date();
  return `${toISODateString(now)}T${now.toTimeString().slice(0, 8)}`;
}

/** The ID the next new mechanic will get. Archived IDs are never reused. */
export function nextMechanicId(mechanics: Mechanic[]): string {
  const highest = Math.max(
    0,
    ...mechanics.map((mechanic) => Number(mechanic.id.replace("MEC-", "")) || 0)
  );
  return `MEC-${String(highest + 1).padStart(4, "0")}`;
}

export function addMechanic(data: MechanicFormData): void {
  updateMechanics([
    ...snapshot.mechanics,
    {
      ...data,
      id: nextMechanicId(snapshot.mechanics),
      jobsDone: 0,
      jobsThisMonth: 0,
      jobsLastMonth: 0,
      liveAssists: 0,
      audit: { createdBy: MOCK_LOGGED_IN_STAFF, createdAt: nowIso() },
    },
  ]);
}

export function updateMechanic(id: string, change: Partial<MechanicFormData>): void {
  replaceMechanic(id, change);
}

export function archiveMechanic(id: string): void {
  replaceMechanic(id, { archived: true, active: false });
}

function replaceMechanic(id: string, change: Partial<Mechanic>) {
  updateMechanics(
    snapshot.mechanics.map((mechanic) =>
      mechanic.id === id
        ? {
            ...mechanic,
            ...change,
            audit: {
              ...mechanic.audit,
              updatedBy: MOCK_LOGGED_IN_STAFF,
              updatedAt: nowIso(),
            },
          }
        : mechanic
    )
  );
}
