import type {
  InventoryItem,
  StockMovement,
  StockMovementRow,
} from "../types/inventory";

export type ItemSort =
  | "default"
  | "name"
  | "price-asc"
  | "price-desc"
  | "quantity-asc"
  | "quantity-desc";

export function sortItems(items: InventoryItem[], sort: ItemSort): InventoryItem[] {
  const sorted = [...items];
  switch (sort) {
    case "name":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "quantity-asc":
      return sorted.sort((a, b) => a.quantity - b.quantity);
    case "quantity-desc":
      return sorted.sort((a, b) => b.quantity - a.quantity);
    default:
      return sorted;
  }
}

/** Matches the search text against the item name and part number. */
export function matchesItem(item: InventoryItem, search: string): boolean {
  const keyword = search.trim().toLowerCase();
  return (
    item.name.toLowerCase().includes(keyword) ||
    item.partNumber.toLowerCase().includes(keyword)
  );
}

/**
 * Sorts movements newest first and adds the item name and running balance.
 * Balances are counted back from current stock, so back-dated movements
 * still give the right figure on every row.
 */
export function buildMovementRows(
  movements: StockMovement[],
  items: InventoryItem[]
): StockMovementRow[] {
  const names = new Map(items.map((item) => [item.id, item.name]));
  const running = new Map(items.map((item) => [item.id, item.quantity]));

  return [...movements]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .map((movement) => {
      const balance = running.get(movement.itemId) ?? 0;
      running.set(movement.itemId, balance - movement.quantity);
      return {
        ...movement,
        itemName: names.get(movement.itemId) ?? movement.itemId,
        balance,
      };
    });
}

/** Movements dated in the same calendar month as the given ISO date. */
export function movementsInMonth(
  movements: StockMovement[],
  isoDate: string
): StockMovement[] {
  const month = isoDate.slice(0, 7);
  return movements.filter((movement) => movement.date.startsWith(month));
}

/** Formats a signed quantity with a proper minus sign, e.g. "+40" or "−4". */
export function formatSignedQuantity(quantity: number): string {
  if (quantity === 0) return "0";
  return quantity > 0 ? `+${quantity}` : `−${Math.abs(quantity)}`;
}
