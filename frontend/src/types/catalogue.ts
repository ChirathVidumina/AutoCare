import type { AuditInfo } from "./operations";

/**
 * Service Catalogue types (M3 module): categories, services and packages.
 */

export type CatalogueItemType = "Service" | "Package";
export type CatalogueStatus = "Active" | "Inactive";

export interface Category {
  id: string; // "CAT-0001"
  name: string;
  description: string;
  type: CatalogueItemType; // what the category groups
  status: CatalogueStatus;
  archived?: boolean;
  audit: AuditInfo;
}

export type CategoryFormData = Pick<Category, "name" | "description" | "type" | "status">;

interface CatalogueItemBase {
  id: string; // "SRV-0001" or "PKG-0001"
  name: string;
  categoryId: string;
  description: string;
  price: number; // LKR
  status: CatalogueStatus;
  imageUrl?: string;
  archived?: boolean;
  audit: AuditInfo;
}

export interface ServiceItem extends CatalogueItemBase {
  type: "Service";
  duration: number; // minutes
  warrantyMonths: number;
}

/** One service inside a package. */
export interface PackageLine {
  serviceId: string;
  quantity: number;
}

/** The price is set by staff; the duration comes from the included services. */
export interface PackageItem extends CatalogueItemBase {
  type: "Package";
  validityDays: number;
  lines: PackageLine[];
}

export type CatalogueItem = ServiceItem | PackageItem;

type FormFields<T> = Omit<T, "id" | "audit" | "archived">;
export type CatalogueItemFormData = FormFields<ServiceItem> | FormFields<PackageItem>;
