import { useMemo } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  InfiniteData,
} from "@tanstack/react-query";
import { notificationService } from "@/lib/services/notificationService";
import type { NotificationListResponse, NotificationStats } from "@/types/notification";

type Options = {
  unread?: boolean;
  type?: string;
  priority?: "low" | "medium" | "high";
  limit?: number;
};

const flatten = (data?: InfiniteData<NotificationListResponse>) =>
  data?.pages.flatMap((p) => p.notifications) ?? [];

export function useNotifications(opts?: Options) {
  const qc = useQueryClient();
  const limit = opts?.limit ?? 20;

  // 👇 build the exact key ONCE and reuse it everywhere
  const baseKey = useMemo(
    () =>
      [
        "notifications",
        { unread: opts?.unread, type: opts?.type, priority: opts?.priority, limit },
      ] as const,
    [opts?.unread, opts?.type, opts?.priority, limit]
  );

  const list = useInfiniteQuery<NotificationListResponse>({
    queryKey: baseKey,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      notificationService.list({
        page: pageParam as number,
        limit,
        read:
          opts?.unread === true ? false :
          opts?.unread === false ? true : undefined,
        type: opts?.type,
        priority: opts?.priority,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNext ? lastPage.pagination.page + 1 : undefined,
    staleTime: 30_000,
  });

  const stats = useQuery<NotificationStats>({
    queryKey: ["notifications", "stats"],
    queryFn: () => notificationService.stats(),
    staleTime: 30_000,
  });

  const setAllReadLocally = () => {
    qc.setQueryData<InfiniteData<NotificationListResponse>>(baseKey, (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.map((p) => ({
          ...p,
          notifications: p.notifications.map((n) =>
            n.isRead ? n : { ...n, isRead: true, readAt: new Date().toISOString() }
          ),
        })),
      };
    });

    qc.setQueryData<NotificationStats>(["notifications", "stats"], (prev) =>
      prev ? { ...prev, unread: 0, read: (prev.read ?? 0) + (prev.unread ?? 0) } : prev
    );
  };

  const setOneReadLocally = (id: string, isRead: boolean) => {
    qc.setQueryData<InfiniteData<NotificationListResponse>>(baseKey, (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.map((p) => ({
          ...p,
          notifications: p.notifications.map((n) =>
            n._id === id
              ? { ...n, isRead, readAt: isRead ? new Date().toISOString() : undefined }
              : n
          ),
        })),
      };
    });

    qc.setQueryData<NotificationStats>(["notifications", "stats"], (prev) => {
      if (!prev) return prev;
      return isRead
        ? { ...prev, unread: Math.max(0, prev.unread - 1), read: prev.read + 1 }
        : { ...prev, unread: prev.unread + 1, read: Math.max(0, prev.read - 1) };
    });
  };

  const removeOneLocally = (id: string) => {
    qc.setQueryData<InfiniteData<NotificationListResponse>>(baseKey, (prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.map((p) => ({
          ...p,
          notifications: p.notifications.filter((n) => n._id !== id),
        })),
      };
    });
  };

  const markRead = useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: baseKey as any });
      setOneReadLocally(id, true);
      return { id };
    },
    onError: (_e, id) => setOneReadLocally(id, false),
    onSettled: () => qc.invalidateQueries({ queryKey: ["notifications", "stats"] }),
  });

  const markUnread = useMutation({
    mutationFn: (id: string) => notificationService.markUnread(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: baseKey as any });
      setOneReadLocally(id, false);
      return { id };
    },
    onError: (_e, id) => setOneReadLocally(id, true),
    onSettled: () => qc.invalidateQueries({ queryKey: ["notifications", "stats"] }),
  });

  const markAllRead = useMutation({
    mutationFn: (vars: { type?: string } | undefined) => notificationService.markAllRead(vars),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: baseKey as any });
      setAllReadLocally();
    },
    onError: () => {
      qc.invalidateQueries({ queryKey: baseKey as any });
      qc.invalidateQueries({ queryKey: ["notifications", "stats"] });
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: baseKey as any });
      qc.invalidateQueries({ queryKey: ["notifications", "stats"] });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => notificationService.delete(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: baseKey as any });
      removeOneLocally(id);
      return { id };
    },
    onError: () => {
      qc.invalidateQueries({ queryKey: baseKey as any });
      qc.invalidateQueries({ queryKey: ["notifications", "stats"] });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["notifications", "stats"] }),
  });

  return {
    list,
    stats,
    markRead,
    markUnread,
    markAllRead,
    remove,
    items: flatten(list.data),
    unreadCount: stats.data?.unread ?? 0,
  };
}
