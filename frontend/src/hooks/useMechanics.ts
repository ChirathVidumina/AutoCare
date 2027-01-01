import { useSyncExternalStore } from "react";
import {
  getMechanicsSnapshot,
  subscribeToMechanics,
  type MechanicsSnapshot,
} from "../mocks/mechanicsStore";

/** Current mechanics and their work; the component re-renders on changes. */
export default function useMechanics(): MechanicsSnapshot {
  return useSyncExternalStore(subscribeToMechanics, getMechanicsSnapshot);
}
