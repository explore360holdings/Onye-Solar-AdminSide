import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Search,
  Eye,
  MoreHorizontal,
  User,
  Mail,
  Phone,
  MapPin,
  TrendingUp,
  TrendingDown,
  Crown,
  Calendar,
  DollarSign,
  Loader2,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import {
  useCustomerAnalytics,
  useCustomers,
  useDashboardAnalytics,
  useCustomerProfile,
  useCustomerOrderHistory,
} from "@/hooks/useCustomerQueries";
import {
  useSendCustomerEmail,
  useBulkSendEmail,
  useBulkDeactivateCustomers,
  useDeactivateCustomer,
  useReactivateCustomer,
} from "@/hooks/useCustomerMutations";

// ---------- helpers ----------

function getStatusColor(status: string) {
  switch (status) {
    case "vip":
      return "bg-accent text-accent-foreground";
    case "active":
      return "bg-success text-success-foreground";
    case "new":
      return "bg-primary text-primary-foreground";
    case "inactive":
      return "bg-muted text-muted-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "vip":
      return "VIP";
    case "active":
      return "Active";
    case "new":
      return "New";
    case "inactive":
      return "Inactive";
    default:
      return status;
  }
}

function EmailVerifiedBadge({ verified }: { verified?: boolean }) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium",
        verified
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
          : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
      ].join(" ")}
      title={verified ? "Email verified" : "Email not verified"}
    >
      {verified ? (
        <svg
          viewBox="0 0 24 24"
          className="h-3 w-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <path d="M22 4 12 14.01l-3-3" />
        </svg>
      ) : (
        <AlertCircle className="h-3 w-3" />
      )}
      {verified ? "Verified" : "Unverified"}
    </span>
  );
}

// ---------- component ----------

export default function Customers() {
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isMailDialogOpen, setIsMailDialogOpen] = useState(false);
  const [mailForm, setMailForm] = useState({ subject: "", message: "" });
  const [mailTo, setMailTo] = useState<any>(null);

  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);
  const [deactivateTarget, setDeactivateTarget] = useState<any>(null);
  const [deactivateReason, setDeactivateReason] = useState("");

  const [reactivateDialogOpen, setReactivateDialogOpen] = useState(false);
  const [reactivateTarget, setReactivateTarget] = useState<any>(null);

  const [selected, setSelected] = useState<string[]>([]);
  const [isBulkMailOpen, setIsBulkMailOpen] = useState(false);
  const [bulkMailForm, setBulkMailForm] = useState({ subject: "", message: "" });
  const [isBulkDeactivateOpen, setIsBulkDeactivateOpen] = useState(false);
  const [bulkDeactivateReason, setBulkDeactivateReason] = useState("");

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyCustomer, setHistoryCustomer] = useState<any>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // queries
  const customerAnalytics = useCustomerAnalytics();
  const dashboardAnalytics = useDashboardAnalytics();
  const customersQuery = useCustomers({
    search: searchTerm || undefined,
    page: currentPage,
    limit: pageSize,
  });

  const customerProfileQuery = useCustomerProfile(selectedCustomer?._id || "");
  const customerOrderHistoryQuery = useCustomerOrderHistory(
    historyCustomer?._id || "",
    { page: 1, limit: 10 }
  );

  // mutations
  const sendEmailMutation = useSendCustomerEmail();
  const bulkSendEmailMutation = useBulkSendEmail();
  const bulkDeactivateMutation = useBulkDeactivateCustomers();
  const deactivateCustomerMutation = useDeactivateCustomer();
  const reactivateCustomerMutation = useReactivateCustomer();

  // selection
  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };
  const selectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked)
      setSelected(customersQuery.data?.customers.map((c) => c._id) || []);
    else setSelected([]);
  };

  // email (single)
  const handleSendEmail = (customer: any) => {
    setMailTo(customer);
    setMailForm({ subject: "", message: "" });
    setIsMailDialogOpen(true);
  };
  const handleSendMailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendEmailMutation.mutateAsync({
        to: mailTo?.email || "",
        subject: mailForm.subject,
        html: mailForm.message,
      });
      toast({ title: "Email sent" });
      setIsMailDialogOpen(false);
    } catch (err) {
      toast({
        title: "Failed to send email",
        description: String(err),
        variant: "destructive",
      });
    }
  };

  // deactivate (single)
  const handleDeactivateAccount = (customer: any) => {
    setDeactivateTarget(customer);
    setDeactivateDialogOpen(true);
  };
  const handleDeactivateConfirm = async () => {
    try {
      await deactivateCustomerMutation.mutateAsync({
        id: deactivateTarget._id,
        reason: deactivateReason,
      });
      toast({ title: "Account deactivated" });
      setDeactivateDialogOpen(false);
      setDeactivateTarget(null);
      setDeactivateReason("");
    } catch (err) {
      console.log(err);
      toast({
        title: "Deactivation failed",
        description: String(err),
        variant: "destructive",
      });
    }
  };

  // reactivate (single)
  const handleReactivateAccount = (customer: any) => {
    setReactivateTarget(customer);
    setReactivateDialogOpen(true);
  };
  const handleReactivateConfirm = async () => {
    try {
      await reactivateCustomerMutation.mutateAsync(reactivateTarget._id);
      toast({ title: "Account reactivated" });
      setReactivateDialogOpen(false);
      setReactivateTarget(null);
    } catch (err) {
      toast({
        title: "Reactivation failed",
        description: String(err),
        variant: "destructive",
      });
    }
  };

  // bulk email
  const handleBulkSendMail = () => {
    setBulkMailForm({ subject: "", message: "" });
    setIsBulkMailOpen(true);
  };
  const handleBulkMailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await bulkSendEmailMutation.mutateAsync({
        customerIds: selected,
        subject: bulkMailForm.subject,
        html: bulkMailForm.message,
        template: bulkMailForm.message,
      });
      toast({ title: "Bulk email sent" });
      setIsBulkMailOpen(false);
      setSelected([]);
    } catch (err) {
      toast({
        title: "Bulk email failed",
        description: String(err),
        variant: "destructive",
      });
    }
  };

  // bulk deactivate
  const handleBulkDeactivate = () => {
    setIsBulkDeactivateOpen(true);
  };
  const handleBulkDeactivateConfirm = async () => {
    try {
      await bulkDeactivateMutation.mutateAsync({
        customerIds: selected,
        reason: bulkDeactivateReason,
      });
      toast({ title: "Bulk deactivated" });
      setIsBulkDeactivateOpen(false);
      setSelected([]);
      setBulkDeactivateReason("");
    } catch (err) {
      toast({
        title: "Bulk deactivate failed",
        description: String(err),
        variant: "destructive",
      });
    }
  };

  // order history
  const handleViewHistory = (customer: any) => {
    setHistoryCustomer(customer);
    setIsHistoryOpen(true);
  };

  const customers = customersQuery.data?.customers || [];
  const pagination = customersQuery.data?.pagination;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Customers</h1>
          <p className="text-muted-foreground">Manage your customer relationships</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {customerAnalytics.isLoading ? (
              <div className="flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : customerAnalytics.isError ? (
              <div className="text-sm text-destructive">Error loading data</div>
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {customerAnalytics.data?.totalCustomers?.toLocaleString() ||
                    customers.length}
                </div>
                <p className="text-xs text-muted-foreground">+12% from last month</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">VIP Customers</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {customerAnalytics.isLoading ? (
              <div className="flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : customerAnalytics.isError ? (
              <div className="text-sm text-destructive">Error loading data</div>
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {customerAnalytics.data?.vipCustomers ||
                    customers.filter((c) => c.status === "vip").length}
                </div>
                <p className="text-xs text-muted-foreground">High-value customers</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {customerAnalytics.isLoading ? (
              <div className="flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : customerAnalytics.isError ? (
              <div className="text-sm text-destructive">Error loading data</div>
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {customerAnalytics.data?.newThisMonth ||
                    customers.filter((c) => c.status === "new").length}
                </div>
                <p className="text-xs text-muted-foreground">New registrations</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {dashboardAnalytics.isLoading ? (
              <div className="flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : dashboardAnalytics.isError ? (
              <div className="text-sm text-destructive">Error loading data</div>
            ) : (
              <>
                <div className="text-2xl font-bold">
                  ₦
                  {dashboardAnalytics.data?.aov?.toLocaleString() ||
                    customerAnalytics.data?.avgOrderValue?.toLocaleString() ||
                    "856"}
                </div>
                <div className="flex items-center text-xs">
                  {dashboardAnalytics.data?.aovChange >= 0 ? (
                    <TrendingUp className="mr-1 h-3 w-3 text-success" />
                  ) : (
                    <TrendingDown className="mr-1 h-3 w-3 text-destructive" />
                  )}
                  <span
                    className={
                      dashboardAnalytics.data?.aovChange >= 0
                        ? "text-success"
                        : "text-destructive"
                    }
                  >
                    {dashboardAnalytics.data?.aovChange >= 0 ? "+" : ""}
                    {dashboardAnalytics.data?.aovChange || 8.2}%
                  </span>
                  <span className="ml-1 text-muted-foreground">from last month</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search customers..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Bulk Action Bar */}
      {selected.length > 0 && (
        <div className="flex items-center justify-between p-4 border rounded bg-muted">
          <span>{selected.length} customer(s) selected</span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleBulkSendMail}>
              Bulk Send Email
            </Button>
            <Button variant="destructive" onClick={handleBulkDeactivate}>
              Bulk Deactivate
            </Button>
          </div>
        </div>
      )}

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            All Customers (
            {customersQuery.isLoading ? "Loading..." : pagination?.total || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {customersQuery.isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="flex items-center space-x-2">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span>Loading customers...</span>
              </div>
            </div>
          ) : customersQuery.isError ? (
            <div className="flex items-center justify-center h-32">
              <div className="text-center space-y-2">
                <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
                <p className="text-muted-foreground">Failed to load customers</p>
              </div>
            </div>
          ) : customers.length === 0 ? (
            <div className="flex items-center justify-center h-32">
              <div className="text-center space-y-2">
                <User className="h-12 w-12 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground">No customers found</p>
                {searchTerm && (
                  <p className="text-sm text-muted-foreground">
                    Try adjusting your search criteria
                  </p>
                )}
              </div>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <input
                        type="checkbox"
                        checked={
                          selected.length === customers.length && customers.length > 0
                        }
                        onChange={selectAll}
                        aria-label="Select all customers"
                      />
                    </TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead>Total Spent</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Order</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer._id}>
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selected.includes(customer._id)}
                          onChange={() => toggleSelect(customer._id)}
                          aria-label={`Select customer ${customer.name}`}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {customer.initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{customer.name}</div>
                            <div className="text-sm text-muted-foreground">
                              Joined {new Date(customer.joinedDate).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center text-sm gap-2">
                            <span className="inline-flex items-center max-w-[200px]" title={customer.email}>
                         <Mail className="mr-2 h-3 w-3 text-muted-foreground" />
                                  <span className="truncate w-20">{customer.email}</span>
                                </span>

                            <EmailVerifiedBadge verified={customer.emailVerified} />
                          </div>
                          <div className="flex items-center text-sm">
                            <Phone className="mr-2 h-3 w-3 text-muted-foreground" />
                            {customer.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {customer.totalOrders}
                      </TableCell>
                      <TableCell className="font-medium">
                        ₦{customer.totalSpent.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={getStatusColor(
                            customer.isDeactivated ? "inactive" : customer.status
                          )}
                        >
                          {getStatusLabel(
                            customer.isDeactivated ? "inactive" : customer.status
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {customer.lastOrderDate
                          ? new Date(customer.lastOrderDate).toLocaleDateString()
                          : "Never"}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <Dialog>
                              <DialogTrigger asChild>
                                <DropdownMenuItem
                                  onSelect={(e) => {
                                    e.preventDefault();
                                    setSelectedCustomer(customer);
                                  }}
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Profile
                                </DropdownMenuItem>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>
                                    Customer Profile - {selectedCustomer?.name}
                                  </DialogTitle>
                                </DialogHeader>
                                {selectedCustomer && customerProfileQuery.data && (
                                  <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-6">
                                      <div className="space-y-4">
                                        <div>
                                          <h3 className="font-semibold mb-2">
                                            Contact Information
                                          </h3>
                                          <div className="space-y-2 text-sm">
                                            <div className="flex items-center gap-2">
                                              <Mail className="h-4 w-4 text-muted-foreground" />
                                              <span>{customerProfileQuery.data.email}</span>
                                              <EmailVerifiedBadge
                                                verified={
                                                  customerProfileQuery.data.emailVerified
                                                }
                                              />
                                            </div>
                                            <div className="flex items-center">
                                              <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                                              {customerProfileQuery.data.phone}
                                            </div>
                                            <div className="flex items-center">
                                              <MapPin className="mr-2 h-4 w-4 text-muted-foreground" />
                                              {customerProfileQuery.data.address ? (
                                                <>
                                                  {
                                                    customerProfileQuery.data.address.street
                                                  }
                                                  ,{" "}
                                                  {
                                                    customerProfileQuery.data.address.city
                                                  }
                                                  ,{" "}
                                                  {
                                                    customerProfileQuery.data.address.state
                                                  }{" "}
                                                  {
                                                    customerProfileQuery.data.address
                                                      .postalCode
                                                  }
                                                </>
                                              ) : (
                                                "No address provided"
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                      </div>

                                      <div className="space-y-4">
                                        <div>
                                          <h3 className="font-semibold mb-2">
                                            Account Summary
                                          </h3>
                                          <div className="space-y-2 text-sm">
                                            <div className="flex justify-between">
                                              <span>Total Orders:</span>
                                              <span className="font-medium">
                                                {customerProfileQuery.data.totalOrders}
                                              </span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span>Total Spent:</span>
                                              <span className="font-medium">
                                                ₦
                                                {customerProfileQuery.data.totalSpent.toLocaleString()}
                                              </span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span>Customer Since:</span>
                                              <span className="font-medium">
                                                {new Date(
                                                  customerProfileQuery.data.createdAt
                                                ).toLocaleDateString()}
                                              </span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                              <span>Status:</span>
                                              <Badge
                                                className={getStatusColor(
                                                  customerProfileQuery.data.isDeactivated
                                                    ? "inactive"
                                                    : "active"
                                                )}
                                              >
                                                {getStatusLabel(
                                                  customerProfileQuery.data.isDeactivated
                                                    ? "inactive"
                                                    : "active"
                                                )}
                                              </Badge>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>

                                    <div>
                                      <h3 className="font-semibold mb-3">
                                        Recent Orders
                                      </h3>
                                      <div className="border rounded-lg">
                                        <Table>
                                          <TableHeader>
                                            <TableRow>
                                              <TableHead>Order ID</TableHead>
                                              <TableHead>Date</TableHead>
                                              <TableHead>Total</TableHead>
                                              <TableHead>Status</TableHead>
                                            </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                            {customerProfileQuery.data.recentOrders.map(
                                              (order) => (
                                                <TableRow key={order.orderId}>
                                                  <TableCell className="font-medium">
                                                    {order.orderId}
                                                  </TableCell>
                                                  <TableCell>
                                                    {new Date(
                                                      order.date
                                                    ).toLocaleDateString()}
                                                  </TableCell>
                                                  <TableCell>
                                                    ₦{order.total.toLocaleString()}
                                                  </TableCell>
                                                  <TableCell>
                                                    <Badge
                                                      className={getStatusColor(
                                                        order.status
                                                      )}
                                                    >
                                                      {order.status}
                                                    </Badge>
                                                  </TableCell>
                                                </TableRow>
                                              )
                                            )}
                                          </TableBody>
                                        </Table>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>

                            <DropdownMenuItem onClick={() => handleSendEmail(customer)}>
                              Send Email
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleViewHistory(customer)}>
                              View History
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {customer.isDeactivated ? (
                              <DropdownMenuItem
                                onClick={() => handleReactivateAccount(customer)}
                              >
                                Reactivate Account
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => handleDeactivateAccount(customer)}
                              >
                                Deactivate Account
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {pagination && pagination.pages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                    {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
                    {pagination.total} customers
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(pagination.page - 1)}
                      disabled={pagination.page <= 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(pagination.page + 1)}
                      disabled={pagination.page >= pagination.pages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* VIP Customers Section */}
      <Card>
        <CardHeader>
          <CardTitle>
            VIP Customers ({customerAnalytics.data?.customers?.filter((c: any) => c.rfm && parseInt(c.rfm) >= 400).length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {customerAnalytics.isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="flex items-center space-x-2">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span>Loading VIP customers...</span>
              </div>
            </div>
          ) : customerAnalytics.isError ? (
            <div className="flex items-center justify-center h-32">
              <div className="text-center space-y-2">
                <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
                <p className="text-muted-foreground">Failed to load VIP customers</p>
              </div>
            </div>
          ) : customerAnalytics.data?.customers?.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead>AOV</TableHead>
                  <TableHead>RFM Score</TableHead>
                  <TableHead>Last Order</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customerAnalytics.data.customers
                  .filter((customer: any) => customer.rfm && parseInt(customer.rfm) >= 400)
                  .map((customer: any) => (
                    <TableRow key={customer._id}>
                      <TableCell className="font-medium">{customer.name}</TableCell>
                      <TableCell className="flex items-center gap-2">
                        {customer.email}
                        <EmailVerifiedBadge verified={customer.emailVerified} />
                      </TableCell>
                      <TableCell>{customer.orderCount}</TableCell>
                      <TableCell>₦{customer.totalSpend.toLocaleString()}</TableCell>
                      <TableCell>₦{customer.aov.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">
                          {customer.rfm}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(customer.lastOrderDate).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No VIP customers found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Send Email Modal */}
      <Dialog
        open={isMailDialogOpen}
        onOpenChange={(open) => {
          if (!sendEmailMutation.isPending) setIsMailDialogOpen(open);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Email to {mailTo?.name}</DialogTitle>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSendMailSubmit}>
            <div>
              <label className="block text-sm font-medium mb-1">To</label>
              <Input value={mailTo?.email || ""} disabled />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Subject</label>
              <Input
                value={mailForm.subject}
                onChange={(e) =>
                  setMailForm((f) => ({ ...f, subject: e.target.value }))
                }
                required
                disabled={sendEmailMutation.isPending}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Message</label>
              <textarea
                className="w-full border rounded p-2 min-h-[100px]"
                value={mailForm.message}
                onChange={(e) =>
                  setMailForm((f) => ({ ...f, message: e.target.value }))
                }
                required
                disabled={sendEmailMutation.isPending}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setIsMailDialogOpen(false)}
                type="button"
                disabled={sendEmailMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={sendEmailMutation.isPending}>
                {sendEmailMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending…
                  </>
                ) : (
                  "Send"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Deactivate Account Modal */}
      <Dialog
        open={deactivateDialogOpen}
        onOpenChange={(open) => {
          if (!deactivateCustomerMutation.isPending) setDeactivateDialogOpen(open);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deactivate Account</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>Are you sure you want to deactivate {deactivateTarget?.name}'s account?</p>
            <div>
              <label className="block text-sm font-medium mb-1">
                Reason for deactivation
              </label>
              <textarea
                className="w-full border rounded p-2 min-h-[80px]"
                value={deactivateReason}
                onChange={(e) => setDeactivateReason(e.target.value)}
                placeholder="Enter reason for deactivation..."
                required
                disabled={deactivateCustomerMutation.isPending}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setDeactivateDialogOpen(false)}
                type="button"
                disabled={deactivateCustomerMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeactivateConfirm}
                disabled={!deactivateReason.trim() || deactivateCustomerMutation.isPending}
              >
                {deactivateCustomerMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deactivating…
                  </>
                ) : (
                  "Deactivate"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reactivate Account Modal */}
      <Dialog
        open={reactivateDialogOpen}
        onOpenChange={(open) => {
          if (!reactivateCustomerMutation.isPending) setReactivateDialogOpen(open);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reactivate Account</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>Are you sure you want to reactivate {reactivateTarget?.name}'s account?</p>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setReactivateDialogOpen(false)}
                type="button"
                disabled={reactivateCustomerMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleReactivateConfirm}
                disabled={reactivateCustomerMutation.isPending}
              >
                {reactivateCustomerMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Re-activating…
                  </>
                ) : (
                  "Reactivate"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Send Email Modal */}
      <Dialog
        open={isBulkMailOpen}
        onOpenChange={(open) => {
          if (!bulkSendEmailMutation.isPending) setIsBulkMailOpen(open);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Send Email</DialogTitle>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleBulkMailSubmit}>
            <div>
              <label className="block text-sm font-medium mb-1">To</label>
              <Input
                value={selected
                  .map((id) => customers.find((c) => c._id === id)?.email)
                .filter(Boolean)
                .join(", ")}
                disabled
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Subject</label>
              <Input
                value={bulkMailForm.subject}
                onChange={(e) =>
                  setBulkMailForm((f) => ({ ...f, subject: e.target.value }))
                }
                required
                disabled={bulkSendEmailMutation.isPending}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Message</label>
              <textarea
                className="w-full border rounded p-2 min-h-[100px]"
                value={bulkMailForm.message}
                onChange={(e) =>
                  setBulkMailForm((f) => ({ ...f, message: e.target.value }))
                }
                required
                disabled={bulkSendEmailMutation.isPending}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setIsBulkMailOpen(false)}
                type="button"
                disabled={bulkSendEmailMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={bulkSendEmailMutation.isPending}>
                {bulkSendEmailMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending…
                  </>
                ) : (
                  "Send"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Bulk Deactivate Modal */}
      <Dialog
        open={isBulkDeactivateOpen}
        onOpenChange={(open) => {
          if (!bulkDeactivateMutation.isPending) setIsBulkDeactivateOpen(open);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Deactivate Accounts</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>Are you sure you want to deactivate {selected.length} customer(s)?</p>
            <div>
              <label className="block text-sm font-medium mb-1">
                Reason for deactivation
              </label>
              <textarea
                className="w-full border rounded p-2 min-h-[80px]"
                value={bulkDeactivateReason}
                onChange={(e) => setBulkDeactivateReason(e.target.value)}
                placeholder="Enter reason for deactivation..."
                required
                disabled={bulkDeactivateMutation.isPending}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setIsBulkDeactivateOpen(false)}
                type="button"
                disabled={bulkDeactivateMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleBulkDeactivateConfirm}
                disabled={!bulkDeactivateReason.trim() || bulkDeactivateMutation.isPending}
              >
                {bulkDeactivateMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deactivating…
                  </>
                ) : (
                  "Deactivate"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Customer History Modal */}
      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order History - {historyCustomer?.name}</DialogTitle>
          </DialogHeader>
          {historyCustomer && (
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground mb-2">
                Email: {historyCustomer.email}
              </div>
              {customerOrderHistoryQuery.isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span>Loading order history...</span>
                  </div>
                </div>
              ) : customerOrderHistoryQuery.isError ? (
                <div className="text-center text-muted-foreground py-4">
                  Failed to load order history.
                </div>
              ) : customerOrderHistoryQuery.data ? (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead>Payment Status</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customerOrderHistoryQuery.data.orders.map((order: any) => (
                        <TableRow key={order._id}>
                          <TableCell className="font-medium">
                            {order.shortCode || order.orderNumber}
                          </TableCell>
                          <TableCell>
                            {new Date(order.createdAt || order.date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {order.isPaid ? (
                              <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                                <CheckCircle className="mr-1 h-3 w-3" />
                                Paid
                              </Badge>
                            ) : (
                              <Badge variant="secondary">
                                <XCircle className="mr-1 h-3 w-3" />
                                Unpaid
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div className={`font-medium ${
                                order.paymentStatus?.toLowerCase() === 'completed' ? 'text-green-700' :
                                order.paymentStatus?.toLowerCase() === 'failed' ? 'text-red-600' :
                                'text-amber-600'
                              }`}>
                                {order.paymentStatus || (order.isPaid ? 'Completed' : 'Pending')}
                              </div>
                              {order.isPaid && order.paidAt && (
                                <div className="text-muted-foreground">
                                  {new Date(order.paidAt).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            ₦{(order.total || order.totalAmount || 0).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {customerOrderHistoryQuery.data.orders.length === 0 && (
                    <div className="text-center text-muted-foreground py-4">
                      No order history found.
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center text-muted-foreground py-4">
                  No order history found.
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
