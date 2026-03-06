import { useMemo, useRef, useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { AdminSidebar } from "./AdminSidebar";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";

import { Bell, Search, User, Menu, Package, ShoppingCart, Users, ArrowRight, MailOpen, Mail, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import { useLogout } from "@/hooks/useAuthMutations";
import { toast } from "@/hooks/use-toast";

import { useNotifications } from "@/hooks/useNotifications";
import { userService } from "@/lib/services/userService";

// ——————————————————————————————————————————————————————————————————————
// Helper: status badge color for mock search results
function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "delivered":
      return "bg-success text-success-foreground";
    case "shipped":
      return "bg-primary text-primary-foreground";
    case "processing":
      return "bg-warning text-warning-foreground";
    case "pending":
      return "bg-muted text-muted-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Profile/account/billing dialogs (unchanged)
  const [profileOpen, setProfileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [billingOpen, setBillingOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  
  // Profile form state
  const [profileForm, setProfileForm] = useState({ name: "", email: "" });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Search popover state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Notifications popover state
  const [notifOpen, setNotifOpen] = useState(false);

  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  // Initialize profile form when dialog opens
  useEffect(() => {
    if (profileOpen && user) {
      setProfileForm({ name: user.name || "", email: user.email || "" });
    }
  }, [profileOpen, user]);

  // Handle profile update
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    
    try {
      const updatedUser = await userService.updateUserProfile({
        name: profileForm.name || undefined,
        email: profileForm.email || undefined,
      });
      
      // Update the user in the store
      setUser(updatedUser);
      
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
      
      setProfileOpen(false);
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // ——— Notifications API hook ———
  const {
    items,                 // flattened notifications
    unreadCount,           // unread badge
    list,                  // infinite query (load more)
    markRead,
    markUnread,
    remove,
  } = useNotifications({ limit: 15 });

  const handleToggleRead = (id: string, isRead: boolean) => {
    if (isRead) {
      markUnread.mutate(id, {
        onError: (e: any) =>
          toast({ title: "Failed to mark unread", description: String(e), variant: "destructive" }),
      });
    } else {
      markRead.mutate(id, {
        onError: (e: any) =>
          toast({ title: "Failed to mark read", description: String(e), variant: "destructive" }),
      });
    }
  };

  const handleDeleteNotif = (id: string) => {
    remove.mutate(id, {
      onSuccess: () => toast({ title: "Notification deleted" }),
      onError: (e: any) =>
        toast({ title: "Delete failed", description: String(e), variant: "destructive" }),
    });
  };

  // ——— Mock search dataset (replace with API when ready) ———
  const searchResults = useMemo(
    () => ({
      orders: [
        { id: "3482", code: "#3482", customer: "Sarah Johnson", amount: 1299.99, status: "Shipped" },
        { id: "3481", code: "#3481", customer: "Mike Chen", amount: 899.99, status: "Processing" },
        { id: "3480", code: "#3480", customer: "Emma Davis", amount: 2499.99, status: "Delivered" },
      ],
      products: [
        { id: "1", name: "300W Monocrystalline Panel", category: "Solar Panels", price: 299.99 },
        { id: "2", name: "Solar Inverter 3000W", category: "Inverters", price: 599.99 },
        { id: "3", name: "Lithium Battery 12V 100Ah", category: "Batteries", price: 399.99 },
      ],
      customers: [
        { id: "1", name: "Sarah Johnson", email: "sarah@example.com", orders: 3 },
        { id: "2", name: "Mike Chen", email: "mike@example.com", orders: 1 },
        { id: "3", name: "Emma Davis", email: "emma@example.com", orders: 2 },
      ],
    }),
    []
  );

  const filteredResults = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return {
      orders: searchResults.orders.filter(
        (o) => o.code.toLowerCase().includes(term) || o.customer.toLowerCase().includes(term)
      ),
      products: searchResults.products.filter(
        (p) => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)
      ),
      customers: searchResults.customers.filter(
        (c) => c.name.toLowerCase().includes(term) || c.email.toLowerCase().includes(term)
      ),
    };
  }, [searchResults, searchTerm]);

  const totalResults =
    filteredResults.orders.length +
    filteredResults.products.length +
    filteredResults.customers.length;

  const handleSearchResultClick = (type: string) => {
    setSearchOpen(false);
    setSearchTerm("");
    if (type === "order") navigate(`/admin/orders`);
    if (type === "product") navigate(`/admin/products`);
    if (type === "customer") navigate(`/admin/customers`);
  };

  // ——— user helpers ———
  const handleLogout = () => setLogoutConfirmOpen(true);
  const confirmLogout = () => {
    logout();
    setLogoutConfirmOpen(false);
  };
  const getUserInitials = () => {
    if (!user?.name) return "U";
    return user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const showSearch = searchOpen && searchTerm.trim().length > 0;

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content */}
      <div className={cn("transition-all duration-300", sidebarCollapsed ? "ml-16" : "ml-64")}>
        {/* Top Navigation */}
        <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
          <div className="flex h-16 items-center justify-between px-6">
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Search (Popover, not Dialog) */}
            <div className="flex items-center space-x-4 flex-1 max-w-md">
              <Popover
                open={showSearch}
                onOpenChange={(open) => {
                  if (!open) setSearchOpen(false);
                }}
              >
                <PopoverTrigger asChild>
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      ref={inputRef}
                      placeholder="Search orders, products, customers..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => {
                        const term = e.target.value;
                        setSearchTerm(term);
                        setSearchOpen(term.trim().length > 0);
                      }}
                      onFocus={() => {
                        if (searchTerm.trim().length > 0) setSearchOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setSearchOpen(false);
                      }}
                    />
                  </div>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  className="w-[28rem] p-0"
                  onOpenAutoFocus={(e) => e.preventDefault()}
                >
                  <div className="p-3 border-b">
                    <span className="text-sm text-muted-foreground">
                      {searchTerm ? `Results for “${searchTerm}”` : "Search"}
                    </span>
                  </div>

                  <div className="max-h-80 overflow-y-auto p-3 space-y-6">
                    {searchTerm.length === 0 ? (
                      <div className="text-center py-10 text-muted-foreground">
                        <Search className="h-10 w-10 mx-auto mb-3 opacity-50" />
                        Start typing to search orders, products, and customers
                      </div>
                    ) : totalResults === 0 ? (
                      <div className="text-center py-10 text-muted-foreground">
                        <Search className="h-10 w-10 mx-auto mb-3 opacity-50" />
                        No results found for “{searchTerm}”
                      </div>
                    ) : (
                      <>
                        {/* Orders */}
                        {filteredResults.orders.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <ShoppingCart className="h-4 w-4" />
                              <h3 className="font-semibold">
                                Orders ({filteredResults.orders.length})
                              </h3>
                            </div>
                            <div className="space-y-2">
                              {filteredResults.orders.map((order) => (
                                <div
                                  key={order.id}
                                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted cursor-pointer"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => handleSearchResultClick("order")}
                                >
                                  <div className="flex flex-col">
                                    <span className="font-medium">{order.code}</span>
                                    <span className="text-sm text-muted-foreground">
                                      {order.customer}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Badge className={getStatusColor(order.status)}>
                                      {order.status}
                                    </Badge>
                                    <span className="font-medium">₦{order.amount}</span>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Products */}
                        {filteredResults.products.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Package className="h-4 w-4" />
                              <h3 className="font-semibold">
                                Products ({filteredResults.products.length})
                              </h3>
                            </div>
                            <div className="space-y-2">
                              {filteredResults.products.map((product) => (
                                <div
                                  key={product.id}
                                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted cursor-pointer"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => handleSearchResultClick("product")}
                                >
                                  <div className="flex flex-col">
                                    <span className="font-medium">{product.name}</span>
                                    <span className="text-sm text-muted-foreground">
                                      {product.category}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium">₦{product.price}</span>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Customers */}
                        {filteredResults.customers.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Users className="h-4 w-4" />
                              <h3 className="font-semibold">
                                Customers ({filteredResults.customers.length})
                              </h3>
                            </div>
                            <div className="space-y-2">
                              {filteredResults.customers.map((customer) => (
                                <div
                                  key={customer.id}
                                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted cursor-pointer"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => handleSearchResultClick("customer")}
                                >
                                  <div className="flex flex-col">
                                    <span className="font-medium">{customer.name}</span>
                                    <span className="text-sm text-muted-foreground">
                                      {customer.email}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">
                                      {customer.orders} orders
                                    </span>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* User / Notifications */}
            <div className="flex items-center space-x-3">
              {/* Notifications Popover tied to API */}
              <Popover open={notifOpen} onOpenChange={setNotifOpen}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="relative">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-destructive border border-white" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96 p-0" align="end">
                  <div className="p-4 border-b font-semibold flex items-center justify-between">
                    <span>Notifications</span>
                    <Badge variant="secondary">{unreadCount} unread</Badge>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y">
                    {list.isLoading ? (
                      <div className="p-4 text-sm text-muted-foreground">Loading…</div>
                    ) : items.length === 0 ? (
                      <div className="p-6 text-center text-muted-foreground text-sm">
                        No notifications
                      </div>
                    ) : (
                      items.map((n) => (
                        <div
                          key={n._id}
                          className={`p-3 text-sm flex items-start justify-between gap-3 ${n.isRead ? "" : "bg-muted/50"}`}
                        >
                          <div className="min-w-0">
                            <div className="font-medium truncate">{n.title}</div>
                            <div className="text-muted-foreground break-words">{n.message}</div>
                            <div className="mt-1 text-xs text-muted-foreground">
                              {new Date(n.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <div className="shrink-0 flex items-center gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              title={n.isRead ? "Mark as unread" : "Mark as read"}
                              onClick={() => handleToggleRead(n._id, n.isRead)}
                              disabled={markRead.isPending || markUnread.isPending}
                            >
                              {n.isRead ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              title="Delete"
                              onClick={() => handleDeleteNotif(n._id)}
                              disabled={remove.isPending}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="border-t p-2 flex items-center gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => list.fetchNextPage()}
                      disabled={!list.hasNextPage || list.isFetchingNextPage}
                    >
                      {list.isFetchingNextPage
                        ? "Loading…"
                        : list.hasNextPage
                        ? "Load more"
                        : "No more"}
                    </Button>
                    <Button
                      variant="link"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate("/admin/notifications");
                      }}
                    >
                      View all
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {getUserInitials()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">{user?.name || "User"}</p>
                      <p className="w-[200px] truncate text-sm text-muted-foreground">
                        {user?.email || "user@example.com"}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setProfileOpen(true)}>Profile Settings</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setAccountOpen(true)}>Account</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setBillingOpen(true)}>Billing</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="text-red-600 focus:text-red-600"
                  >
                    {isLoggingOut ? "Logging out..." : "Log out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Logout Confirmation Dialog */}
        <Dialog open={logoutConfirmOpen} onOpenChange={setLogoutConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Logout</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Are you sure you want to log out? You will need to log in again to access the admin panel.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setLogoutConfirmOpen(false)} disabled={isLoggingOut}>
                  Cancel
                </Button>
                <Button onClick={confirmLogout} disabled={isLoggingOut} variant="destructive">
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Profile Modal */}
        <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Profile Settings</DialogTitle>
            </DialogHeader>
            <form className="space-y-4" onSubmit={handleUpdateProfile}>
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <Input 
                  value={profileForm.name} 
                  onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <Input 
                  type="email"
                  value={profileForm.email} 
                  onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Note: Password changes are handled separately for security.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setProfileOpen(false)} type="button">
                  Cancel
                </Button>
                <Button type="submit" disabled={isUpdatingProfile}>
                  {isUpdatingProfile ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Account Modal */}
        <Dialog open={accountOpen} onOpenChange={setAccountOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Account Settings</DialogTitle>
            </DialogHeader>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Username</label>
                <Input defaultValue={user?.name?.toLowerCase().replace(/\s+/g, "") || ""} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Language</label>
                <Input defaultValue="English" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Timezone</label>
                <Input defaultValue="UTC-5" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setAccountOpen(false)} type="button">
                  Cancel
                </Button>
                <Button type="submit">Save</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Billing Modal */}
        <Dialog open={billingOpen} onOpenChange={setBillingOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Billing</DialogTitle>
            </DialogHeader>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Card Number</label>
                <Input defaultValue="**** **** **** 1234" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Billing Address</label>
                <Input defaultValue="123 Solar Street, Green Valley, CA" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Invoice History</label>
                <div className="border rounded p-2 text-xs bg-muted">No invoices found (mock)</div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setBillingOpen(false)} type="button">
                  Close
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Page Content */}
        <main className="flex-1 space-y-6 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
