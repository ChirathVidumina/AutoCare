import { useSyncExternalStore } from "react";
import {
  getInventorySnapshot,
  subscribeToInventory,
  type InventorySnapshot,
} from "../mocks/inventoryStore";

/** Current inventory data; the component re-renders when it changes. */
export default function useInventory(): InventorySnapshot {
  return useSyncExternalStore(subscribeToInventory, getInventorySnapshot);
}
