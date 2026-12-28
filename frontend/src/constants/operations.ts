/**
 * Operations Constants (M2 Module)
 */

export const SERVICE_CHARGE = 500; // LKR, fixed per job card
export const VAT_RATE = 0.18; // 18% VAT on (subtotal + service charge)
export const VAT_PERCENT = Math.round(VAT_RATE * 10000) / 100; // 18, as stored on invoices
export const INVOICE_DUE_DAYS = 7; // due date = issue date + 7 days
export const JOB_CARDS_PAGE_SIZE = 7;
export const CUSTOMERS_PAGE_SIZE = 8;

export const VEHICLE_MAKES = [
  "Toyota",
  "Honda",
  "Suzuki",
  "Nissan",
  "Mitsubishi",
  "Mazda",
  "Hyundai",
  "Kia",
  "Micro",
  "BMW",
  "Mercedes-Benz",
  "Other",
] as const;