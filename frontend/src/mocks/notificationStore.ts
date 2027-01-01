import type { AppNotification } from "../types/notification";
import { mockNotifications } from "./notificationsMockData";

/**
 * In-memory notifications shared by the page, sidebar and header until the API is ready.
 * Replace these functions with notificationService calls when the backend lands.
 */

let notifications: AppNotification[] = mockNotifications;

const listeners = new Set<() => void>();

function update(next: AppNotification[]) {
  notifications = next;
  listeners.forEach((listener) => listener());
}

export function subscribeToNotifications(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getNotifications(): AppNotification[] {
  return notifications;
}

export function markNotificationRead(id: string): void {
  update(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)));
}

export function markAllNotificationsRead(): void {
  update(notifications.map((n) => (n.read ? n : { ...n, read: true })));
}
