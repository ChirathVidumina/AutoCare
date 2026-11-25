/**
 * Service Catalogue Types for AutoCare (M3 Module)
 * Categories, Individual Services, and Service Packages.
 */

export type CategoryType = "Services" | "Packages" | "Both";
export type CategoryStatus = "Active" | "Inactive";

export interface Category {
  id: string;
  name: string;
  description: string;
  type: CategoryType;
  status: CategoryStatus;
  totalServices?: number;
  totalPackages?: number;
  createdAt?: string;
}

export type ServiceType = "SERVICE" | "PACKAGE";
export type ServiceItemStatus = "Active" | "Inactive";

export interface CatalogueServiceItem {
  id: string;
  code: string;
  name: string;
  category: string;
  duration: string;
  price: number;
  type: ServiceType;
  status: ServiceItemStatus;
  description?: string;
  includedServices?: string[];
  image?: string;
}
