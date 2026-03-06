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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Search,
  Eye,
  Edit,
  MoreHorizontal,
  Calendar,
  Download,
  Loader2,
  Package,
  AlertCircle,
  CheckCircle, // Icon for paid status
  XCircle,      // Icon for unpaid status
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";
import { DateRange } from "react-day-picker";
import { AdminOrder, UpdateOrderRequest } from "@/lib/services/orderService";
import { useOrderMutations, useOrders } from "@/hooks/useOrderMutations";

/**
 * Safely formats a date string into a readable format (e.g., "Sep 22, 2025").
 * @param dateInput The date string or object from the API.
 * @returns A formatted date string, or "N/A" if the date is invalid.
 */
function formatDate(dateInput: string | Date | undefined | null): string {
  if (!dateInput) {
    return "N/A";
  }
  try {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) {
      // The date is invalid
      return "Invalid Date";
    }
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (error) {
    // Fallback for any other unexpected errors
    return "Invalid Date";
  }
}

/**
 * Determines the background color and text color for a given order status.
 * @param status The status string of the order.
 * @returns A string of Tailwind CSS classes for styling.
 */
function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case "delivered":
      return "bg-green-500 text-white";
    case "shipped":
      return "bg-blue-500 text-white";
    case "processing":
      return "bg-yellow-500 text-black";
    case "pending":
      return "bg-gray-400 text-black";
    case "cancelled":
      return "bg-red-500 text-white";
    case "refunded":
      return "bg-purple-500 text-white";
    case "failed":
      return "bg-destructive text-destructive-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export default function Orders() {
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [statusOrder, setStatusOrder] = useState<AdminOrder | null>(null);
  const [newStatus, setNewStatus] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);

  const { updateOrderMutation, cancelOrderMutation } = useOrderMutations();

  // Fetch orders with pagination and filters
  const { data: ordersData, isLoading, error } = useOrders({
    page: currentPage,
    limit: 10,
    status: statusFilter === 'all' ? undefined : statusFilter,
    startDate: dateRange?.from?.toISOString(),
    endDate: dateRange?.to?.toISOString(),
  });

  const orders = ordersData?.orders || [];

  const filteredOrders = orders.filter(order => {
    if (!order || !order.user) {
      return false; // Skip malformed order data
    }
    const lowerCaseSearch = searchTerm.toLowerCase();
    return (
      order.user.name.toLowerCase().includes(lowerCaseSearch) ||
      order.shortCode.toLowerCase().includes(lowerCaseSearch) ||
      order.user.email.toLowerCase().includes(lowerCaseSearch)
    );
  });

  const handleExportOrders = () => {
    const ordersToExport = filteredOrders.length > 0 ? filteredOrders : orders;
    
    if (!ordersToExport || ordersToExport.length === 0) {
      toast({
        title: "No Orders to Export",
        description: "There are no orders that match the current filters.",
        variant: "destructive",
      });
      return;
    }

    const csvHeaders = [
      'Order ID', 'Customer Name', 'Customer Email', 'Date',
      'Status', 'Payment Status', 'Total', 'Products', 'Payment Method'
    ];

    const csvRows = ordersToExport.map(order => [
      order.shortCode,
      order.user?.name || 'Unknown',
      order.user?.email || 'No email',
      formatDate(order.createdAt || order.date),
      order.status,
      order.isPaid ? 'Paid' : 'Unpaid',
      (order.total || order.totalAmount || 0).toFixed(2),
      order.orderItems?.map(item =>
        `${item.product?.name || 'Product not found'} (Qty: ${item.qty})`
      ).join('; ') || 'No products',
      order.paymentMethod || 'Unknown'
    ]);

    // Escape commas and quotes in CSV data
    const csvContent = [
      csvHeaders.join(','),
      ...csvRows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `orders-export-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Successful",
      description: `Exported ${ordersToExport.length} orders to CSV file.`,
    });
  };

  const handleViewOrder = (order: AdminOrder) => {
    setSelectedOrder(order);
    setIsDialogOpen(true);
  };

  const handleUpdateStatus = (order: AdminOrder) => {
    setStatusOrder(order);
    setNewStatus(order.status);
    setIsStatusDialogOpen(true);
  };

  const handleSaveStatus = () => {
    if (statusOrder && newStatus) {
      updateOrderMutation.mutate({
        orderId: statusOrder._id,
        data: { status: newStatus as any }
      });
      setIsStatusDialogOpen(false);
      setStatusOrder(null);
    }
  };

  const handleCancelOrder = (order: AdminOrder) => {
    if (confirm(`Are you sure you want to cancel order ${order.shortCode}? This action cannot be undone.`)) {
        cancelOrderMutation.mutate(order._id);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setDateRange(undefined);
    setCurrentPage(1);
    toast({
      title: "Filters Cleared",
      description: "All filters have been reset.",
    });
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground">Manage and track customer orders</p>
        </div>
        <Button onClick={handleExportOrders} disabled={isLoading || orders.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Export Orders
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-grow min-w-[250px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by Order ID, Name, Email..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="New">New</SelectItem>
                <SelectItem value="Processing">Processing</SelectItem>
                <SelectItem value="Shipped">Shipped</SelectItem>
                <SelectItem value="Delivered">Delivered</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full sm:w-auto">
                  <Calendar className="mr-2 h-4 w-4" />
                  {dateRange?.from && dateRange?.to ? 
                   `${formatDate(dateRange.from)} - ${formatDate(dateRange.to)}` : 
                   "Date Range"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <CalendarComponent
                  mode="range"
                  selected={dateRange}
                  onSelect={setDateRange}
                  className="rounded-md border"
                />
              </PopoverContent>
            </Popover>
            {(searchTerm || statusFilter !== 'all' || dateRange) && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>Clear All</Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            All Orders ({isLoading ? '...' : ordersData?.totalOrders || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
          ) : error ? (
            <div className="text-center py-8 text-destructive">Error: {error.message}</div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-12"><Package className="mx-auto h-12 w-12 text-gray-400" /><h3 className="mt-2 text-sm font-medium text-gray-900">No orders found</h3><p className="mt-1 text-sm text-gray-500">Try adjusting your search or filter criteria.</p></div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Payment Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order._id}>
                      <TableCell className="font-medium">{order.shortCode}</TableCell>
                      <TableCell>
                        <div>{order.user.name}</div>
                        <div className="text-sm text-muted-foreground">{order.user.email}</div>
                      </TableCell>
                      <TableCell>{formatDate(order.createdAt || order.date)}</TableCell>
                      <TableCell><Badge className={getStatusColor(order.status)}>{order.status}</Badge></TableCell>
                      <TableCell>
                        {order.isPaid ? (
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-200"><CheckCircle className="mr-1 h-3 w-3" />Paid</Badge>
                        ) : (
                          <Badge variant="secondary"><XCircle className="mr-1 h-3 w-3" />Unpaid</Badge>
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
                            <div className="text-muted-foreground">{formatDate(order.paidAt)}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium">₦{(order.total || order.totalAmount || 0).toFixed(2)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewOrder(order)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUpdateStatus(order)}><Edit className="mr-2 h-4 w-4" />Update Status</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => handleCancelOrder(order)}>Cancel Order</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {ordersData && ordersData.pages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">Page {ordersData.page} of {ordersData.pages}</div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</Button>
                    <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(ordersData.pages, p + 1))} disabled={currentPage === ordersData.pages}>Next</Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details - {selectedOrder?.shortCode}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Customer Information</h3>
                  <p className="text-sm">{selectedOrder.user.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedOrder.user.email}</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Order & Payment Status</h3>
                  <div className="flex flex-col space-y-2 items-start">
                    <Badge className={getStatusColor(selectedOrder.status)}>{selectedOrder.status}</Badge>
                    {selectedOrder.isPaid ? (
                      <Badge className="bg-green-100 text-green-800"><CheckCircle className="mr-2 h-4 w-4" />Paid on {formatDate(selectedOrder.paidAt)}</Badge>
                    ) : (
                      <Badge variant="destructive"><XCircle className="mr-2 h-4 w-4" />Payment Not Received</Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><h3 className="font-semibold mb-2">Shipping Address</h3><address className="text-sm not-italic">{selectedOrder.shippingAddress.street}<br />{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zipCode}</address></div>
                <div><h3 className="font-semibold mb-2">Billing Address</h3><address className="text-sm not-italic">{selectedOrder.billingAddress.street}<br />{selectedOrder.billingAddress.city}, {selectedOrder.billingAddress.state} {selectedOrder.billingAddress.zipCode}</address></div>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Order Items</h3>
                <div className="space-y-2">
                  {selectedOrder.orderItems?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-2 border rounded">
                      <div className="flex items-center space-x-3"><img src={item.product?.image} alt={item.product?.name} className="w-10 h-10 object-cover rounded" /><div><p className="font-medium">{item.product?.name || 'Product not found'}</p><p className="text-sm text-muted-foreground">Qty: {item.qty}</p></div></div>
                      <div className="text-right"><p className="font-medium">₦{(item.price * item.qty).toFixed(2)}</p><p className="text-sm text-muted-foreground">₦{item.price?.toFixed(2)} each</p></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-between items-center pt-4 border-t"><span className="font-semibold">Total:</span><span className="text-xl font-bold">₦{(selectedOrder.total || selectedOrder.totalAmount || 0).toFixed(2)}</span></div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Order Status</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>Order: <span className="font-mono">{statusOrder?.shortCode}</span></p>
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger><SelectValue placeholder="Select new status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="New">New</SelectItem>
                <SelectItem value="Processing">Processing</SelectItem>
                <SelectItem value="Shipped">Shipped</SelectItem>
                <SelectItem value="Delivered">Delivered</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsStatusDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveStatus} disabled={!newStatus || updateOrderMutation.isPending}>
                {updateOrderMutation.isPending ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</>) : ('Save')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}