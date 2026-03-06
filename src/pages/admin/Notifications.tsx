import { useState, useMemo } from "react";
import { useNotifications } from "@/hooks/useNotifications";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { Bell, CheckCheck, Trash2, MailOpen, Mail, Filter } from "lucide-react";

// Optional: define your known types/priorities (strings can be anything your backend emits)
const KNOWN_TYPES = ["order", "system", "inventory", "billing"];
const PRIORITIES = ["low", "medium", "high"] as const;

export default function NotificationsPage() {
  // Local filters
  const [showUnreadOnly, setShowUnreadOnly] = useState<boolean>(false);
  const [type, setType] = useState<string | undefined>(undefined);
  const [priority, setPriority] = useState<"low" | "medium" | "high" | undefined>(undefined);

  // Hook with filters
  const { list, stats, items, unreadCount, markRead, markUnread, markAllRead, remove } = useNotifications({
    unread: showUnreadOnly ? true : undefined, // undefined = no filter
    type,
    priority,
    limit: 15,
  });

  const isLoading = list.isLoading || stats.isLoading;
  const isEmpty = !isLoading && items.length === 0;

  const headerSub = useMemo(() => {
    if (stats.data) {
      const { total, unread, read } = stats.data;
      return `${total} total • ${unread} unread • ${read} read`;
    }
    return "—";
  }, [stats.data]);

  const handleMarkAllRead = () => {
    if (!unreadCount) return;
    markAllRead.mutate(undefined, {
      onSuccess: () => toast({ title: "All notifications marked as read" }),
      onError: (e: any) => toast({ title: "Failed to mark all read", description: String(e), variant: "destructive" }),
    });
  };

  const handleToggleRead = (id: string, isRead: boolean) => {
    if (isRead) {
      markUnread.mutate(id, {
        onError: (e: any) => toast({ title: "Failed to mark unread", description: String(e), variant: "destructive" }),
      });
    } else {
      markRead.mutate(id, {
        onError: (e: any) => toast({ title: "Failed to mark read", description: String(e), variant: "destructive" }),
      });
    }
  };

  const handleDelete = (id: string) => {
    remove.mutate(id, {
      onSuccess: () => toast({ title: "Notification deleted" }),
      onError: (e: any) => toast({ title: "Delete failed", description: String(e), variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">{headerSub}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={unreadCount ? "default" : "outline"} className="flex items-center gap-1">
            <Bell className="h-3.5 w-3.5" />
            {unreadCount} unread
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            disabled={!unreadCount || markAllRead.isPending}
          >
            <CheckCheck className="h-4 w-4 mr-2" />
            Mark all read
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <CardTitle className="text-base">Filters</CardTitle>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Switch
                id="unread-only"
                checked={showUnreadOnly}
                onCheckedChange={(v) => setShowUnreadOnly(v)}
              />
              <label htmlFor="unread-only" className="text-sm text-muted-foreground cursor-pointer">
                Unread only
              </label>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Type</span>
              <Select value={type ?? "all"} onValueChange={(v) => setType(v === "all" ? undefined : v)}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {KNOWN_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Priority</span>
              <Select
                value={priority ?? "all"}
                onValueChange={(v) =>
                  setPriority(v === "all" ? undefined : (v as "low" | "medium" | "high"))
                }
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p[0].toUpperCase() + p.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-0">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="p-4">
                  <Skeleton className="h-4 w-1/3 mb-2" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              ))}
            </div>
          ) : isEmpty ? (
            <div className="p-10 text-center text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2" />
              No notifications
            </div>
          ) : (
            <div className="divide-y">
              {items.map((n) => (
                <div
                  key={n._id}
                  className={`px-4 py-3 flex items-start justify-between gap-4 ${n.isRead ? "bg-background" : "bg-muted/40"}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{n.title}</span>
                      {n.priority && (
                        <Badge variant={n.priority === "high" ? "destructive" : "secondary"}>
                          {n.priority}
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground break-words">
                      {n.message}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {new Date(n.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleToggleRead(n._id, n.isRead)}
                      disabled={markRead.isPending || markUnread.isPending}
                      title={n.isRead ? "Mark as unread" : "Mark as read"}
                    >
                      {n.isRead ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(n._id)}
                      disabled={remove.isPending}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Footer / Load more */}
          <Separator />
          <div className="p-3">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => list.fetchNextPage()}
              disabled={!list.hasNextPage || list.isFetchingNextPage}
            >
              {list.isFetchingNextPage
                ? "Loading..."
                : list.hasNextPage
                ? "Load more"
                : "No more notifications"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
