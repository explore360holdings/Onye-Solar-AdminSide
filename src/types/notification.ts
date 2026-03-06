export type NotificationPriority = "low" | "medium" | "high";
export type NotificationType =
  | "ORDER_SHIPPED"
  | "LOW_STOCK"
  | "PAYMENT_FAILED"
  | "SYSTEM"
  | string; // allow backend-defined strings

export interface NotificationItem {
  _id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  priority: NotificationPriority;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
  // You populate recipient on the server; we don’t need it on FE for now
}

export interface NotificationListResponse {
  notifications: NotificationItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  typeStats: Record<string, number>;
  priorityStats: Record<string, number>;
}
