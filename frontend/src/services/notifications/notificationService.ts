/**
 * Notification Service (M1 Module)
 * Connects to future Spring Boot endpoints for in-app notifications.
 */

import { apiClient } from "../apiClient";
import type { AppNotification } from "../../types/notification";

export const notificationService = {
  async getNotifications(): Promise<AppNotification[]> {
    return apiClient.get<AppNotification[]>("notifications");
  },

  async markRead(id: string): Promise<void> {
    return apiClient.patch<void>(`notifications/${id}/read`);
  },

  async markAllRead(): Promise<void> {
    return apiClient.patch<void>("notifications/read-all");
  },
};
