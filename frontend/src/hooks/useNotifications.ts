import { useSyncExternalStore } from "react";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  subscribeToNotifications,
} from "../mocks/notificationStore";

/** Current notifications; every component using this re-renders when they change. */
export default function useNotifications() {
  const notifications = useSyncExternalStore(subscribeToNotifications, getNotifications);

  return {
    notifications,
    unreadCount: notifications.filter((n) => !n.read).length,
    markRead: markNotificationRead,
    markAllRead: markAllNotificationsRead,
  };
}
