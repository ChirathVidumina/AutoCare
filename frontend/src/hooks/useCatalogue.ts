import { useSyncExternalStore } from "react";
import {
  getCatalogueSnapshot,
  subscribeToCatalogue,
  type CatalogueSnapshot,
} from "../mocks/catalogueStore";

/** Current catalogue data; the component re-renders when it changes. */
export default function useCatalogue(): CatalogueSnapshot {
  return useSyncExternalStore(subscribeToCatalogue, getCatalogueSnapshot);
}
