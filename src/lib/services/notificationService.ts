// src/lib/services/notificationService.ts
import { api } from "@/lib/api";
import type {
  NotificationItem,
  NotificationListResponse,
  NotificationStats,
} from "@/types/notification";

type ListParams = {
  page?: number;
  limit?: number;
  read?: boolean;
  type?: string;
  priority?: "low" | "medium" | "high";
};

// Helper to build query string
function buildQuery(params?: Record<string, unknown>) {
  if (!params) return "";
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") sp.append(k, String(v));
  }
  const q = sp.toString();
  return q ? `?${q}` : "";
}

export const notificationService = {
  list(params?: ListParams) {
    const qs = buildQuery(params);
    // NOTE: If your VITE_API_URL already ends with /api, this becomes /api/notifications
    // If not, change to "/api/notifications" explicitly.
    return api.get<NotificationListResponse>(`/notifications${qs}`);
  },

  get(id: string) {
    return api.get<NotificationItem>(`/notifications/${id}`);
  },

  stats() {
    return api.get<NotificationStats>("/notifications/stats");
  },

  markRead(id: string) {
    return api.patch<{ message: string; notification: NotificationItem }>(
      `/notifications/${id}/read`,
      {}
    );
  },

  markUnread(id: string) {
    return api.patch<{ message: string; notification: NotificationItem }>(
      `/notifications/${id}/unread`,
      {}
    );
  },

  markAllRead(params?: { type?: string }) {
    const qs = buildQuery(params);
    return api.patch<{ message: string; modifiedCount: number }>(
      `/notifications/read-all${qs}`,
      {}
    );
  },

  delete(id: string) {
    return api.delete<{ message: string }>(`/notifications/${id}`);
  },

  // admin (optional)
  create(payload: {
    recipientId: string;
    type: string;
    title: string;
    message: string;
    data?: Record<string, any>;
    priority?: "low" | "medium" | "high";
    expiresAt?: string;
  }) {
    return api.post("/notifications", payload);
  },

  createBulk(payload: {
    userIds: string[];
    type: string;
    title: string;
    message: string;
    data?: Record<string, any>;
    priority?: "low" | "medium" | "high";
    expiresAt?: string;
  }) {
    return api.post("/notifications/bulk", payload);
  },
};
