import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { toast } from "@/hooks/use-toast";
import { DateRange } from "react-day-picker";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Filter,
  Download,
  Eye,
  Calendar,
  MoreHorizontal,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { useTransactions, useTransactionMutations } from "@/hooks/useTransactionQueries";
import { ITransaction, TransactionStatus } from "@/lib/services/transactionService";
import { api, getAuthToken } from '@/lib/api';
/**
 * Safely formats a date string into a readable format
 */
function formatDate(dateInput: string | Date | undefined | null): string {
  if (!dateInput) {
    return "N/A";
  }
  try {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) {
      return "Invalid Date";
    }
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    return "Invalid Date";
  }
}

/**
 * Get status color for badges
 */
function getStatusColor(status: TransactionStatus): string {
  switch (status) {
    case 'successful':
      return 'bg-green-100 text-green-800 hover:bg-green-200';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
    case 'processing':
      return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
    case 'failed':
      return 'bg-red-100 text-red-800 hover:bg-red-200';
    case 'cancelled':
      return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    case 'refunded':
      return 'bg-purple-100 text-purple-800 hover:bg-purple-200';
    case 'chargeback':
      return 'bg-orange-100 text-orange-800 hover:bg-orange-200';
    case 'expired':
      return 'bg-slate-100 text-slate-800 hover:bg-slate-200';
    default:
      return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
  }
}

/**
 * Get status icon
 */
function getStatusIcon(status: TransactionStatus) {
  switch (status) {
    case 'successful':
      return <CheckCircle className="h-4 w-4" />;
    case 'pending':
      return <Clock className="h-4 w-4" />;
    case 'processing':
      return <RefreshCw className="h-4 w-4" />;
    case 'failed':
      return <XCircle className="h-4 w-4" />;
    case 'cancelled':
      return <XCircle className="h-4 w-4" />;
    case 'refunded':
      return <RefreshCw className="h-4 w-4" />;
    case 'chargeback':
      return <AlertTriangle className="h-4 w-4" />;
    case 'expired':
      return <Clock className="h-4 w-4" />;
    default:
      return <Clock className="h-4 w-4" />;
  }
}

export default function Transactions() {
  const [selectedTransaction, setSelectedTransaction] = useState<ITransaction | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);

  // Fetch transactions with pagination and filters
  const { data: transactionsData, isLoading, error } = useTransactions({
    page: currentPage,
    limit: 10,
    status: statusFilter === 'all' ? undefined : statusFilter as TransactionStatus,
    startDate: dateRange?.from?.toISOString(),
    endDate: dateRange?.to?.toISOString(),
    search: searchTerm || undefined,
  });

  const transactions = transactionsData?.transactions || [];


  const handleExportTransactions = () => {
    if (!transactions || transactions.length === 0) {
      toast({
        title: "No Transactions to Export",
        description: "There are no transactions that match the current filters.",
        variant: "destructive",
      });
      return;
    }

    const csvHeaders = [
      'Transaction ID', 'Reference', 'Customer Name', 'Customer Email', 'Amount',
      'Currency', 'Status', 'Created Date', 'Paid Date'
    ];

    const csvRows = transactions.map(transaction => [
      transaction.transactionId.toString(),
      transaction.reference,
      `${transaction.customer.name}`,
      transaction.customer.email,
      transaction.amount.toFixed(2),
      transaction.currency,
      transaction.status,
      formatDate(transaction.createdAt),
      formatDate(transaction.paidAt),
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
    link.setAttribute('download', `transactions-export-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Successful",
      description: `Exported ${transactions.length} transactions to CSV file.`,
    });
  };

  const handleViewTransaction = (transaction: ITransaction) => {
    setSelectedTransaction(transaction);
    setIsDialogOpen(true);

  };



  const handleViewOrder = async (orderId: string) => {
    setLoadingOrder(true);
    setIsOrderDialogOpen(true);
    


    
    try {
      const token = getAuthToken();
      console.log('🔑 Token exists:', !!token);
      console.log('🔑 Token preview:', token?.substring(0, 20) + '...');
      console.log('📦 Fetching order ID:', orderId);
      console.log('🌐 API URL:', import.meta.env.VITE_API_URL);
      
      const data = await api.get<any>(`/orders/${orderId}`);
      console.log('✅ Order data received:', data);
      
      // Handle if response is wrapped in data property
      setSelectedOrder(data.data || data);
    } catch (error) {
      console.error('❌ Order fetch error:', error);
      console.error('❌ Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        orderId,
        hasToken: !!getAuthToken()
      });
      const errorMessage = error instanceof Error ? error.message : "Failed to load order details";
      toast({
        title: "Unable to Load Order",
        description: errorMessage.includes("Not authorized") 
          ? "You don't have permission to view this order or the order doesn't exist."
          : errorMessage,
        variant: "destructive"
      });
      setIsOrderDialogOpen(false);
    } finally {
      setLoadingOrder(false);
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-lg font-semibold">Error loading transactions</p>
          <p className="text-muted-foreground">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground">
            Manage and monitor all payment transactions
          </p>
        </div>
        <Button onClick={handleExportTransactions} className="w-full sm:w-auto">
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by reference, customer name, or email..."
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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="successful">Successful</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
                <SelectItem value="chargeback">Chargeback</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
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

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>
            {transactionsData?.totalTransactions || 0} total transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction) => {
                  console.log(transaction.customer.name)
                  return (
                    <TableRow key={transaction._id}>
                      <TableCell className="font-medium">
                        <div>
                          <div className="font-mono text-sm">{transaction.transactionId}</div>
                          <div className="text-xs text-muted-foreground">{transaction.reference}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div>{transaction.customer.name} </div>
                          <div className="text-sm text-muted-foreground">{transaction.customer.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <span className="font-medium">₦{transaction.amount.toFixed(2)}</span>
                          <span className="text-xs text-muted-foreground">{transaction.currency}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(transaction.status)}>
                          {getStatusIcon(transaction.status)}
                          <span className="ml-1 capitalize">{transaction.status}</span>
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(transaction.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewTransaction(transaction)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            {transaction.order && (
                              <DropdownMenuItem onClick={() => handleViewOrder(transaction.order!)}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Order
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                }

                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {transactionsData && transactionsData.pages > 1 && (
            <div className="flex items-center justify-between space-x-2 py-4">
              <div className="text-sm text-muted-foreground">
                Page {transactionsData.page} of {transactionsData.pages}
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, transactionsData.pages))}
                  disabled={currentPage === transactionsData.pages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
          </DialogHeader>
          {selectedTransaction && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Transaction Info</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">ID:</span> {selectedTransaction.transactionId}</div>
                    <div><span className="font-medium">Reference:</span> {selectedTransaction.reference}</div>
                    <div><span className="font-medium">Amount:</span> ₦{selectedTransaction.amount.toFixed(2)} {selectedTransaction.currency}</div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Status:</span>
                      <Badge className={getStatusColor(selectedTransaction.status)}>
                        {getStatusIcon(selectedTransaction.status)}
                        <span className="ml-1 capitalize">{selectedTransaction.status}</span>
                      </Badge>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Customer Info</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Name:</span> {selectedTransaction.customer.name} </div>
                    <div><span className="font-medium">Email:</span> {selectedTransaction.customer.email}</div>
                    <div><span className="font-medium">Customer ID:</span> {selectedTransaction.customer.id}</div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Dates</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><span className="font-medium">Created:</span> {formatDate(selectedTransaction.createdAt)}</div>
                  <div><span className="font-medium">Updated:</span> {formatDate(selectedTransaction.updatedAt)}</div>
                  {selectedTransaction.paidAt && (
                    <div><span className="font-medium">Paid:</span> {formatDate(selectedTransaction.paidAt)}</div>
                  )}
                </div>
              </div>

              {selectedTransaction.order && (
                <div>
                  <h3 className="font-semibold mb-2">Order Information</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-sm"><span className="font-medium">Order ID:</span> {selectedTransaction.order}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleViewOrder(selectedTransaction.order!)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Order
                    </Button>
                  </div>
                </div>
              )}

              {selectedTransaction.statusHistory.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Status History</h3>
                  <div className="space-y-2">
                    {selectedTransaction.statusHistory.map((history, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                        <Badge className={getStatusColor(history.status)}>
                          {getStatusIcon(history.status)}
                          <span className="ml-1 capitalize">{history.status}</span>
                        </Badge>
                        <span className="text-sm text-muted-foreground">{formatDate(history.changedAt)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Order Details Dialog */}
      <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>
          {loadingOrder ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : selectedOrder ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Order Information</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Order ID:</span> {selectedOrder.id || selectedOrder._id}</div>
                    <div><span className="font-medium">Order Code:</span> {selectedOrder.shortCode || 'N/A'}</div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Status:</span>
                      <Badge>{selectedOrder.status}</Badge>
                    </div>
                    <div><span className="font-medium">Total:</span> ₦{selectedOrder.total?.toFixed(2) || '0.00'}</div>
                    <div><span className="font-medium">Payment:</span> {selectedOrder.paymentMethod || 'N/A'}</div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Payment Status:</span>
                      <Badge variant={selectedOrder.isPaid ? "default" : "secondary"}>
                        {selectedOrder.paymentStatus || (selectedOrder.isPaid ? 'Paid' : 'Unpaid')}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Customer Information</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Name:</span> {selectedOrder.customer?.name || 'N/A'}</div>
                    <div><span className="font-medium">Email:</span> {selectedOrder.customer?.email || 'N/A'}</div>
                    <div><span className="font-medium">Customer ID:</span> {selectedOrder.customer?._id || 'N/A'}</div>
                  </div>
                </div>
              </div>

              {selectedOrder.shippingAddress && (
                <div>
                  <h3 className="font-semibold mb-2">Shipping Address</h3>
                  <div className="text-sm space-y-1">
                    <div>{selectedOrder.shippingAddress.street}</div>
                    <div>{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.postalCode}</div>
                    <div>{selectedOrder.shippingAddress.country}</div>
                  </div>
                </div>
              )}

              {selectedOrder.billingAddress && (
                <div>
                  <h3 className="font-semibold mb-2">Billing Address</h3>
                  <div className="text-sm space-y-1">
                    <div>{selectedOrder.billingAddress.street}</div>
                    <div>{selectedOrder.billingAddress.city}, {selectedOrder.billingAddress.state} {selectedOrder.billingAddress.postalCode}</div>
                    <div>{selectedOrder.billingAddress.country}</div>
                  </div>
                </div>
              )}

              {selectedOrder.orderItems && selectedOrder.orderItems.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Order Items</h3>
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>Quantity</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedOrder.orderItems.map((item: any, index: number) => (
                          <TableRow key={index}>
                            <TableCell>{item.product?.name || 'N/A'}</TableCell>
                            <TableCell>{item.qty}</TableCell>
                            <TableCell>₦{item.price?.toFixed(2) || '0.00'}</TableCell>
                            <TableCell>₦{(item.qty * (item.price || 0)).toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-semibold mb-2">Order Timeline</h3>
                <div className="space-y-2 text-sm">
                  <div><span className="font-medium">Order Date:</span> {formatDate(selectedOrder.date)}</div>
                  {selectedOrder.paidAt && (
                    <div><span className="font-medium">Paid At:</span> {formatDate(selectedOrder.paidAt)}</div>
                  )}
                  {selectedOrder.deliveredAt && (
                    <div><span className="font-medium">Delivered:</span> {formatDate(selectedOrder.deliveredAt)}</div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No order data available
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
