import type {
  CatalogueItem,
  Category,
  PackageItem,
  PackageLine,
  ServiceItem,
} from "../types/catalogue";

export const isService = (item: CatalogueItem): item is ServiceItem =>
  item.type === "Service";

export const isPackage = (item: CatalogueItem): item is PackageItem =>
  item.type === "Package";

/** Formats minutes as "45 min", "2 h" or "2 h 30 min". */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

export interface PackageTotals {
  serviceCount: number; // a service included twice counts as 2
  value: number; // price of the services when bought one by one
  duration: number; // minutes
}

export function getPackageTotals(
  lines: PackageLine[],
  services: ServiceItem[]
): PackageTotals {
  const byId = new Map(services.map((service) => [service.id, service]));
  return lines.reduce<PackageTotals>(
    (totals, line) => {
      const service = byId.get(line.serviceId);
      return {
        serviceCount: totals.serviceCount + line.quantity,
        value: totals.value + (service?.price ?? 0) * line.quantity,
        duration: totals.duration + (service?.duration ?? 0) * line.quantity,
      };
    },
    { serviceCount: 0, value: 0, duration: 0 }
  );
}

export function getItemDuration(item: CatalogueItem, services: ServiceItem[]): number {
  return isPackage(item) ? getPackageTotals(item.lines, services).duration : item.duration;
}

/** Matches the search text against the ID, name and category name. */
export function matchesCatalogueItem(
  item: CatalogueItem,
  categoryName: string,
  search: string
): boolean {
  const keyword = search.trim().toLowerCase();
  return [item.id, item.name, categoryName].some((text) =>
    text.toLowerCase().includes(keyword)
  );
}

export function matchesCategory(category: Category, search: string): boolean {
  const keyword = search.trim().toLowerCase();
  return [category.id, category.name, category.description].some((text) =>
    text.toLowerCase().includes(keyword)
  );
}

export function countItemsInCategory(categoryId: string, items: CatalogueItem[]): number {
  return items.filter((item) => item.categoryId === categoryId).length;
}

export function getPackagesUsingService(
  serviceId: string,
  items: CatalogueItem[]
): PackageItem[] {
  return items
    .filter(isPackage)
    .filter((item) => item.lines.some((line) => line.serviceId === serviceId));
}

/** Why a category can't be archived, or undefined when it can. */
export function getCategoryArchiveBlock(
  category: Category,
  items: CatalogueItem[]
): string | undefined {
  const count = countItemsInCategory(category.id, items);
  if (count === 0) return undefined;
  const label = `${category.type.toLowerCase()}${count === 1 ? "" : "s"}`;
  return `This category still has ${count} ${label}. Move or archive them first.`;
}

/** Why a service or package can't be archived, or undefined when it can. */
export function getItemArchiveBlock(
  item: CatalogueItem,
  items: CatalogueItem[]
): string | undefined {
  const reasons: string[] = [];
  if (item.status === "Active") reasons.push("Set to Inactive before archiving.");

  const packages = getPackagesUsingService(item.id, items);
  if (packages.length > 0) {
    const names = packages.map((p) => p.name).join(", ");
    reasons.push(`This service is part of ${names}. Remove it from there first.`);
  }
  return reasons.length > 0 ? reasons.join(" ") : undefined;
}

/** The active item with the most bookings this month, if there is one. */
export function getMostBooked(
  items: CatalogueItem[],
  bookings: Record<string, number>
): { item: CatalogueItem; count: number } | null {
  return items
    .filter((item) => item.status === "Active")
    .reduce<{ item: CatalogueItem; count: number } | null>((best, item) => {
      const count = bookings[item.id] ?? 0;
      return count > (best?.count ?? 0) ? { item, count } : best;
    }, null);
}
