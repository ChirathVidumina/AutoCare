import type {
  CatalogueItem,
  CatalogueItemFormData,
  Category,
  CategoryFormData,
} from "../types/catalogue";
import type { AuditInfo } from "../types/operations";
import { toISODateString } from "../utils/date";
import { mockBookingsThisMonth, mockCatalogueItems, mockCategories } from "./catalogueMockData";

/**
 * In-memory catalogue shared by the Categories and Services & Packages pages
 * until the API is ready. Replace these functions with catalogueService calls
 * when the backend lands.
 */

const MOCK_LOGGED_IN_STAFF = "Kasun Perera";

export interface CatalogueSnapshot {
  categories: Category[];
  items: CatalogueItem[];
  bookingsThisMonth: Record<string, number>;
}

let snapshot: CatalogueSnapshot = {
  categories: mockCategories,
  items: mockCatalogueItems,
  bookingsThisMonth: mockBookingsThisMonth,
};

const listeners = new Set<() => void>();

function update(next: Partial<CatalogueSnapshot>) {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((listener) => listener());
}

export function subscribeToCatalogue(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getCatalogueSnapshot(): CatalogueSnapshot {
  return snapshot;
}

function nextId(prefix: string, ids: string[]): string {
  const max = ids
    .filter((id) => id.startsWith(`${prefix}-`))
    .reduce((highest, id) => Math.max(highest, Number(id.slice(prefix.length + 1)) || 0), 0);
  return `${prefix}-${String(max + 1).padStart(4, "0")}`;
}

const nowIso = () => {
  const now = new Date();
  return `${toISODateString(now)}T${now.toTimeString().slice(0, 8)}`;
};

const newAudit = (): AuditInfo => ({
  createdBy: MOCK_LOGGED_IN_STAFF,
  createdAt: nowIso(),
});

const editedAudit = (audit: AuditInfo): AuditInfo => ({
  ...audit,
  updatedBy: MOCK_LOGGED_IN_STAFF,
  updatedAt: nowIso(),
});

// ----- Categories -----

export function addCategory(data: CategoryFormData): void {
  const id = nextId("CAT", snapshot.categories.map((category) => category.id));
  update({ categories: [...snapshot.categories, { ...data, id, audit: newAudit() }] });
}

export function updateCategory(id: string, data: CategoryFormData): void {
  update({
    categories: snapshot.categories.map((category) =>
      category.id === id
        ? { ...category, ...data, audit: editedAudit(category.audit) }
        : category
    ),
  });
}

export function archiveCategory(id: string): void {
  update({
    categories: snapshot.categories.map((category) =>
      category.id === id ? { ...category, archived: true } : category
    ),
  });
}

// ----- Services and packages -----

export function addCatalogueItem(data: CatalogueItemFormData): void {
  const prefix = data.type === "Package" ? "PKG" : "SRV";
  const id = nextId(prefix, snapshot.items.map((item) => item.id));
  update({ items: [...snapshot.items, { ...data, id, audit: newAudit() }] });
}

export function updateCatalogueItem(id: string, data: CatalogueItemFormData): void {
  update({
    items: snapshot.items.map((item) =>
      item.id === id ? { ...data, id, audit: editedAudit(item.audit) } : item
    ),
  });
}

export function archiveCatalogueItem(id: string): void {
  update({
    items: snapshot.items.map((item) =>
      item.id === id ? { ...item, archived: true } : item
    ),
  });
}
