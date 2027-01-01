import { useSyncExternalStore } from "react";
import {
  getStaffSnapshot,
  subscribeToStaff,
  type StaffSnapshot,
} from "../mocks/staffStore";

/** Current staff and roles; the component re-renders when they change. */
export default function useStaff(): StaffSnapshot {
  return useSyncExternalStore(subscribeToStaff, getStaffSnapshot);
}
