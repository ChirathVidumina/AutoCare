import type { AppNotification } from "../types/notification";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

/** Times are set back from now, so the list always looks recent. */
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

// Newest first
export const mockNotifications: AppNotification[] = [
  {
    id: "NTF-0008",
    category: "Stock",
    kind: "out-of-stock",
    title: "Brake Pads Out of Stock",
    message: "Inventory level of Brake Pads has reached zero. Restock immediately.",
    createdAt: ago(0),
    read: false,
  },
  {
    id: "NTF-0007",
    category: "Stock",
    kind: "low-stock",
    title: "Low Stock - Engine Oil",
    message: "Only 5 units remaining. Reorder to avoid service delays.",
    createdAt: ago(10 * MINUTE),
    read: false,
  },
  {
    id: "NTF-0006",
    category: "Booking",
    kind: "new-booking",
    title: "New Service Booking Received",
    message: "A new booking has been created for Toyota Yaris (SP-CDD-7571).",
    createdAt: ago(25 * MINUTE),
    read: false,
  },
  {
    id: "NTF-0005",
    category: "Booking",
    kind: "service-delayed",
    title: "Service Delayed",
    message: "Service for Honda Civic (WP-KF-6670) is delayed due to part unavailability.",
    createdAt: ago(HOUR),
    read: true,
  },
  {
    id: "NTF-0004",
    category: "Booking",
    kind: "service-completed",
    title: "Service Completed by Mechanic",
    message: "Full service for Nissan Caravan (SP-NS-4467) has been completed.",
    createdAt: ago(2 * HOUR),
    read: true,
  },
  {
    id: "NTF-0003",
    category: "Payment",
    kind: "payment-successful",
    title: "Payment Successful",
    message: "LKR 25,000 payment received for Booking BKG-1024.",
    createdAt: ago(3 * HOUR),
    read: false,
  },
  {
    id: "NTF-0002",
    category: "Payment",
    kind: "payment-failed",
    title: "Payment Failed",
    message: "Payment attempt failed for Booking BKG-1010. Follow up required.",
    createdAt: ago(5 * HOUR),
    read: false,
  },
  {
    id: "NTF-0001",
    category: "Booking",
    kind: "service-overdue",
    title: "Vehicle Overdue for Service",
    message: "Toyota Hilux (SP-CD-2233) is overdue for scheduled service.",
    createdAt: ago(24 * HOUR),
    read: true,
  },
];
