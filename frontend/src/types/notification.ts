/**
 * Notification Types for AutoCare
 */

export type NotificationCategory = "Stock" | "Booking" | "Payment";

/** What happened. Decides the icon and colour. */
export type NotificationKind =
  | "out-of-stock"
  | "low-stock"
  | "new-booking"
  | "service-delayed"
  | "service-completed"
  | "service-overdue"
  | "payment-successful"
  | "payment-failed";

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  kind: NotificationKind;
  title: string;
  message: string;
  createdAt: string; // ISO date-time with time zone
  read: boolean;
}
