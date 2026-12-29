import type { CatalogueItem, Category } from "../types/catalogue";

// Mock catalogue data used until Spring Boot API integration.
// CAT-0001 to 0004, SRV-0001 to 0006 and PKG-0001 match the backend dev seed.
// CAT-0005 to 0008 are inventory categories there, so they are skipped here.

const KASUN = "Kasun Perera";
const NIMALI = "Nimali Fernando";

const created = (date: string) => ({ createdBy: KASUN, createdAt: `${date}T09:00:00` });
const edited = (date: string, updated: string) => ({
  ...created(date),
  updatedBy: NIMALI,
  updatedAt: `${updated}T14:30:00`,
});

export const mockCategories: Category[] = [
  { id: "CAT-0001", name: "Maintenance", type: "Service", status: "Active", description: "Regular servicing, oil changes and fluid replacement", audit: edited("2026-10-05", "2026-12-10") },
  { id: "CAT-0002", name: "Diagnostics", type: "Service", status: "Active", description: "Computer scans, health checks and fault finding", audit: created("2026-10-05") },
  { id: "CAT-0003", name: "Tyres & Alignment", type: "Service", status: "Active", description: "Wheel alignment, balancing and tyre rotation", audit: created("2026-10-05") },
  { id: "CAT-0004", name: "Electrical & A/C", type: "Service", status: "Active", description: "Battery, lighting and air conditioning work", audit: edited("2026-10-05", "2026-11-18") },
  { id: "CAT-0009", name: "Brakes & Suspension", type: "Service", status: "Active", description: "Brake pads, shock absorbers and suspension repairs", audit: created("2026-10-12") },
  { id: "CAT-0010", name: "Engine & Transmission", type: "Service", status: "Active", description: "Tune-ups and gearbox servicing", audit: created("2026-10-12") },
  { id: "CAT-0011", name: "Wash & Detailing", type: "Service", status: "Active", description: "Body wash, vacuum and interior cleaning", audit: created("2026-10-20") },
  { id: "CAT-0012", name: "Body & Paint", type: "Service", status: "Inactive", description: "Dent removal and touch-up painting. Paint booth not open yet", audit: edited("2026-11-02", "2026-12-01") },
  { id: "CAT-0013", name: "Annual Care", type: "Package", status: "Active", description: "Year-round service bundles for regular customers", audit: created("2026-11-02") },
  { id: "CAT-0014", name: "Safety & Inspection", type: "Package", status: "Active", description: "Check-ups before long trips and yearly licence renewal", audit: created("2026-11-02") },
  { id: "CAT-0015", name: "Seasonal Offers", type: "Package", status: "Active", description: "Limited-time bundles for Avurudu and the monsoon", audit: edited("2026-11-09", "2026-12-15") },
];

export const mockCatalogueItems: CatalogueItem[] = [
  // Services
  { id: "SRV-0001", type: "Service", name: "Full Service", categoryId: "CAT-0001", price: 18500, duration: 150, warrantyMonths: 3, status: "Active", description: "Complete periodic service: engine oil and filter, fluid top-up, brake check and a 40-point inspection.", audit: edited("2026-10-06", "2026-12-10") },
  { id: "SRV-0002", type: "Service", name: "Wheel Alignment", categoryId: "CAT-0003", price: 4500, duration: 45, warrantyMonths: 1, status: "Active", description: "Computerised 4-wheel alignment with a before and after report.", audit: created("2026-10-06") },
  { id: "SRV-0003", type: "Service", name: "Hybrid Battery Health Check", categoryId: "CAT-0002", price: 12500, duration: 90, warrantyMonths: 0, status: "Active", description: "Hybrid battery cell test and cooling fan check for Aqua, Prius, Axio and Vezel, with a printed report.", audit: created("2026-10-06") },
  { id: "SRV-0004", type: "Service", name: "Brake Fluid Flush", categoryId: "CAT-0001", price: 5500, duration: 45, warrantyMonths: 6, status: "Active", description: "Replace old brake fluid with DOT 4 and bleed all four wheels.", audit: created("2026-10-06") },
  { id: "SRV-0005", type: "Service", name: "Engine Oil & Filter Change", categoryId: "CAT-0001", price: 9500, duration: 45, warrantyMonths: 3, status: "Active", description: "Drain and refill engine oil and fit a new oil filter.", audit: edited("2026-10-06", "2026-12-14") },
  { id: "SRV-0006", type: "Service", name: "A/C Gas Refill", categoryId: "CAT-0004", price: 8500, duration: 60, warrantyMonths: 3, status: "Active", description: "Leak test, vacuum and recharge of air conditioning gas.", audit: created("2026-10-06") },
  { id: "SRV-0007", type: "Service", name: "Wheel Balancing", categoryId: "CAT-0003", price: 3200, duration: 40, warrantyMonths: 1, status: "Active", description: "Balance all four wheels, weights included.", audit: created("2026-10-14") },
  { id: "SRV-0008", type: "Service", name: "Tyre Rotation", categoryId: "CAT-0003", price: 1800, duration: 30, warrantyMonths: 0, status: "Active", description: "Rotate tyres for even wear and set the pressure.", audit: created("2026-10-14") },
  { id: "SRV-0009", type: "Service", name: "Front Brake Pad Replacement", categoryId: "CAT-0009", price: 6500, duration: 60, warrantyMonths: 6, status: "Active", description: "Fit new front brake pads and clean the calipers. Parts are charged separately.", audit: created("2026-10-14") },
  { id: "SRV-0010", type: "Service", name: "Shock Absorber Replacement", categoryId: "CAT-0009", price: 9800, duration: 120, warrantyMonths: 6, status: "Active", description: "Replace one pair of shock absorbers. Parts are charged separately.", audit: created("2026-10-14") },
  { id: "SRV-0011", type: "Service", name: "Computerised Engine Scan", categoryId: "CAT-0002", price: 3500, duration: 30, warrantyMonths: 0, status: "Active", description: "OBD-II scan with fault codes explained and cleared.", audit: created("2026-10-21") },
  { id: "SRV-0012", type: "Service", name: "Body Wash & Vacuum", categoryId: "CAT-0011", price: 2200, duration: 45, warrantyMonths: 0, status: "Active", description: "Exterior foam wash, underbody rinse and interior vacuum.", audit: created("2026-10-21") },
  { id: "SRV-0013", type: "Service", name: "Interior Deep Cleaning", categoryId: "CAT-0011", price: 9500, duration: 180, warrantyMonths: 0, status: "Active", description: "Seat, carpet and roof lining shampoo with odour removal.", audit: created("2026-10-21") },
  { id: "SRV-0014", type: "Service", name: "Engine Tune-Up", categoryId: "CAT-0010", price: 11500, duration: 120, warrantyMonths: 3, status: "Active", description: "Spark plug check, throttle body cleaning and idle adjustment.", audit: created("2026-11-03") },
  { id: "SRV-0015", type: "Service", name: "Transmission Fluid Change", categoryId: "CAT-0010", price: 8900, duration: 75, warrantyMonths: 6, status: "Active", description: "Drain and refill gearbox fluid for automatic and CVT vehicles.", audit: created("2026-11-03") },
  { id: "SRV-0016", type: "Service", name: "Battery & Alternator Test", categoryId: "CAT-0004", price: 1500, duration: 20, warrantyMonths: 0, status: "Active", description: "12V battery load test and charging system check.", audit: created("2026-11-03") },
  { id: "SRV-0017", type: "Service", name: "Emission Test Preparation", categoryId: "CAT-0002", price: 2800, duration: 30, warrantyMonths: 0, status: "Active", description: "Exhaust gas check before the yearly emission test.", audit: created("2026-11-10") },
  { id: "SRV-0018", type: "Service", name: "Headlight Restoration", categoryId: "CAT-0004", price: 4800, duration: 60, warrantyMonths: 3, status: "Inactive", description: "Polish and reseal faded headlight lenses.", audit: edited("2026-11-10", "2026-12-08") },

  // Packages
  { id: "PKG-0001", type: "Package", name: "Annual Care Pack", categoryId: "CAT-0013", price: 39900, validityDays: 365, status: "Active", description: "Two full services and two alignments in one year.", lines: [{ serviceId: "SRV-0001", quantity: 2 }, { serviceId: "SRV-0002", quantity: 2 }], audit: created("2026-11-12") },
  { id: "PKG-0002", type: "Package", name: "Hybrid Health Pack", categoryId: "CAT-0013", price: 22900, validityDays: 90, status: "Active", description: "Battery, engine scan and A/C care for hybrid owners.", lines: [{ serviceId: "SRV-0003", quantity: 1 }, { serviceId: "SRV-0011", quantity: 1 }, { serviceId: "SRV-0006", quantity: 1 }, { serviceId: "SRV-0016", quantity: 1 }], audit: created("2026-11-12") },
  { id: "PKG-0003", type: "Package", name: "Long Trip Safety Check", categoryId: "CAT-0014", price: 12900, validityDays: 30, status: "Active", description: "Brakes, wheels and battery checked before an outstation trip.", lines: [{ serviceId: "SRV-0002", quantity: 1 }, { serviceId: "SRV-0007", quantity: 1 }, { serviceId: "SRV-0004", quantity: 1 }, { serviceId: "SRV-0016", quantity: 1 }], audit: created("2026-11-16") },
  { id: "PKG-0004", type: "Package", name: "Revenue Licence Ready Pack", categoryId: "CAT-0014", price: 15500, validityDays: 30, status: "Active", description: "Tune-up, scan and emission check before renewing the revenue licence.", lines: [{ serviceId: "SRV-0014", quantity: 1 }, { serviceId: "SRV-0011", quantity: 1 }, { serviceId: "SRV-0017", quantity: 1 }], audit: created("2026-11-16") },
  { id: "PKG-0005", type: "Package", name: "Monsoon Protection Pack", categoryId: "CAT-0015", price: 11900, validityDays: 60, status: "Active", description: "Brakes, alignment, battery and underbody wash for the rainy season.", lines: [{ serviceId: "SRV-0004", quantity: 1 }, { serviceId: "SRV-0002", quantity: 1 }, { serviceId: "SRV-0016", quantity: 1 }, { serviceId: "SRV-0012", quantity: 1 }], audit: edited("2026-11-20", "2026-12-15") },
  { id: "PKG-0006", type: "Package", name: "Avurudu Travel Pack", categoryId: "CAT-0015", price: 17500, validityDays: 30, status: "Inactive", description: "Oil change, A/C refill and body wash before the Avurudu holidays. Opens in April.", lines: [{ serviceId: "SRV-0005", quantity: 1 }, { serviceId: "SRV-0006", quantity: 1 }, { serviceId: "SRV-0012", quantity: 1 }], audit: created("2026-11-20") },
  { id: "PKG-0007", type: "Package", name: "Fleet Van Care Pack", categoryId: "CAT-0013", price: 46500, validityDays: 365, status: "Active", description: "Quarterly oil change, tyre rotation and wash for company vans.", lines: [{ serviceId: "SRV-0005", quantity: 4 }, { serviceId: "SRV-0008", quantity: 4 }, { serviceId: "SRV-0012", quantity: 4 }], audit: created("2026-11-27") },
];

/** How often each item was booked this month, for the "Most Popular" cards. */
export const mockBookingsThisMonth: Record<string, number> = {
  "SRV-0001": 46,
  "SRV-0002": 27,
  "SRV-0005": 38,
  "SRV-0006": 19,
  "SRV-0009": 12,
  "SRV-0011": 21,
  "SRV-0012": 33,
  "PKG-0001": 14,
  "PKG-0002": 9,
  "PKG-0003": 11,
  "PKG-0005": 6,
};
