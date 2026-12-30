import { apiClient } from "../apiClient";
import type { LiveAssistSession } from "../../types/liveAssist";

export const liveAssistApi = {
  listSessions: (status?: string) =>
    apiClient.get<LiveAssistSession[]>(
      status ? `/support/live-assist?status=${status}` : "/support/live-assist"
    ),

  getSession: (sessionId: string) =>
    apiClient.get<LiveAssistSession>(`/support/live-assist/${sessionId}`),

  acceptSession: (sessionId: string) =>
    apiClient.post<LiveAssistSession>(
      `/support/live-assist/${sessionId}/accept`,
      {}
    ),

  assignMechanic: (sessionId: string, mechanicId: string) =>
    apiClient.patch<LiveAssistSession>(
      `/support/live-assist/${sessionId}/assign-mechanic`,
      { mechanicId }
    ),

  saveNotes: (sessionId: string, diagnosticNotes: string) =>
    apiClient.patch<LiveAssistSession>(
      `/support/live-assist/${sessionId}/notes`,
      { diagnosticNotes }
    ),

  endSession: (sessionId: string) =>
    apiClient.post<LiveAssistSession>(
      `/support/live-assist/${sessionId}/end`,
      {}
    ),
};