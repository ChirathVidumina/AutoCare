import type {
  InventoryItem,
  ItemFormData,
  NewStockMovement,
  StockMovement,
} from "../types/inventory";
import { getStockStatus } from "../types/inventory";
import { toISODateString } from "../utils/date";
import { mockInventoryItems, mockStockMovements } from "./inventoryMockData";

/**
 * In-memory inventory shared by every inventory page until the API is ready.
 * Replace these functions with inventoryService calls when the backend lands.
 */

const MOCK_LOGGED_IN_STAFF = "Kasun Perera";

export interface InventorySnapshot {
  items: InventoryItem[];
  movements: StockMovement[];
}

let snapshot: InventorySnapshot = {
  items: mockInventoryItems,
  movements: mockStockMovements,
};

const listeners = new Set<() => void>();

function update(next: InventorySnapshot) {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

export function subscribeToInventory(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getInventorySnapshot(): InventorySnapshot {
  return snapshot;
}

function nextId(prefix: string, ids: string[]): string {
  const max = ids.reduce(
    (highest, id) => Math.max(highest, Number(id.replace(`${prefix}-`, "")) || 0),
    0
  );
  return `${prefix}-${String(max + 1).padStart(4, "0")}`;
}

function createMovement(movement: NewStockMovement): StockMovement {
  return {
    ...movement,
    id: nextId("SM", snapshot.movements.map((m) => m.id)),
    recordedBy: MOCK_LOGGED_IN_STAFF,
  };
}

/** Raises one alert when an item leaves "in stock", not for every later use. */
function withAlert(
  before: InventoryItem | null,
  after: InventoryItem,
  date: string
): InventoryItem {
  const wasLow = before !== null && getStockStatus(before) !== "in-stock";
  const isLow = getStockStatus(after) !== "in-stock";
  return isLow && !wasLow ? { ...after, lastAlertAt: date } : after;
}

const nowIso = () => {
  const now = new Date();
  return `${toISODateString(now)}T${now.toTimeString().slice(0, 8)}`;
};

export function addInventoryItem(data: ItemFormData): void {
  const today = toISODateString(new Date());
  const id = nextId("IT", snapshot.items.map((item) => item.id));
  const item = withAlert(
    null,
    { ...data, id, audit: { createdBy: MOCK_LOGGED_IN_STAFF, createdAt: nowIso() } },
    today
  );
  const opening =
    data.quantity === 0
      ? []
      : [
          createMovement({
            date: today,
            itemId: id,
            type: "adjustment",
            quantity: data.quantity,
            reference: "Opening stock",
          }),
        ];
  update({
    items: [...snapshot.items, item],
    movements: [...opening, ...snapshot.movements],
  });
}

/** Saves an edit. A changed quantity is also logged as an adjustment. */
export function updateInventoryItem(id: string, data: ItemFormData): void {
  const current = snapshot.items.find((item) => item.id === id);
  if (!current) return;

  const today = toISODateString(new Date());
  const now = nowIso();
  const difference = data.quantity - current.quantity;
  const updated = withAlert(
    current,
    {
      ...current,
      ...data,
      audit: {
        ...(current.audit ?? { createdBy: MOCK_LOGGED_IN_STAFF, createdAt: now }),
        updatedBy: MOCK_LOGGED_IN_STAFF,
        updatedAt: now,
      },
    },
    today
  );
  const correction =
    difference === 0
      ? []
      : [
          createMovement({
            date: today,
            itemId: id,
            type: "adjustment",
            quantity: difference,
            reference: "Item edit",
          }),
        ];
  update({
    items: snapshot.items.map((item) => (item.id === id ? updated : item)),
    movements: [...correction, ...snapshot.movements],
  });
}

export function archiveInventoryItem(id: string): void {
  update({
    ...snapshot,
    items: snapshot.items.map((item) =>
      item.id === id ? { ...item, archived: true } : item
    ),
  });
}

/** Records a movement and changes the item's stock by the same amount. */
export function recordStockMovement(movement: NewStockMovement): void {
  update({
    items: snapshot.items.map((item) =>
      item.id === movement.itemId
        ? withAlert(
            item,
            { ...item, quantity: item.quantity + movement.quantity },
            movement.date
          )
        : item
    ),
    movements: [createMovement(movement), ...snapshot.movements],
  });
}
