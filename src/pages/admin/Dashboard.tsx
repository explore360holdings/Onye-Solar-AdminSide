import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Eye,
  BarChart3,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useDashboardQueries } from "@/hooks/useDashboardQueries";
import { orderService } from "@/lib/services/orderService";
import { useQuery } from "@tanstack/react-query";
import { Component, ReactNode } from "react";
import { AreaChartComponent, BarChartComponent, DoughnutChartComponent, ProductPerformanceChartComponent, SaleStatisticsChartComponent, DualAxisChartComponent } from "@/components/ui/chart";

// Error Boundary Component
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Dashboard Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-2">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
            <h3 className="text-lg font-semibold">Something went wrong</h3>
            <p className="text-muted-foreground">Please refresh the page to try again.</p>
            <Button onClick={() => window.location.reload()}>Refresh Page</Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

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

function DashboardContent() {
  const navigate = useNavigate();
  const { dashboardData, analyticsOverview, topProducts, salesPerformance } = useDashboardQueries();

  const isLoading = dashboardData.isLoading || analyticsOverview.isLoading || topProducts.isLoading || salesPerformance.isLoading;
  const isError = dashboardData.isError || analyticsOverview.isError || topProducts.isError || salesPerformance.isError;

  // Get recent orders
  const recentOrders = useQuery({
    queryKey: ['orders', 'recent'],
    queryFn: () => orderService.getAllOrders({ limit: 5 }),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const handleViewSite = () => {
    window.open('/', '_blank');
  };

  const handleViewAllOrders = () => {
    navigate('/admin/orders');
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading dashboard data...</span>
        </div>
      </div>
    );
  }

  // Show error state
  if (isError) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-2">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <h3 className="text-lg font-semibold">Error loading dashboard</h3>
          <p className="text-muted-foreground">Failed to load dashboard data. Please try again.</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  // Prepare KPI data from API
  const kpiData = [
    {
      title: "Total Revenue",
      value: `₦${analyticsOverview.data?.totalRevenue?.toLocaleString() || '0'}`,
      change: `${analyticsOverview.data?.totalRevenueChange || 0}%`,
      trend: analyticsOverview.data?.totalRevenueChange >= 0 ? "up" : "down",
      icon: DollarSign,
    },
    {
      title: "Orders Today",
      value: dashboardData.data?.ordersToday?.toString() || '0',
      change: `${analyticsOverview.data?.aovChange || 0}%`,
      trend: analyticsOverview.data?.aovChange >= 0 ? "up" : "down",
      icon: ShoppingCart,
    },
    {
      title: "Active Customers",
      value: analyticsOverview.data?.totalCustomers?.toLocaleString() || '0',
      change: `${analyticsOverview.data?.totalCustomersChange || 0}%`,
      trend: analyticsOverview.data?.totalCustomersChange >= 0 ? "up" : "down",
      icon: Users,
    },
    {
      title: "Low Stock Items",
      value: dashboardData.data?.lowStockItems?.toString() || '0',
      change: `${analyticsOverview.data?.lowStockItemsChange || 0}%`,
      trend: analyticsOverview.data?.lowStockItemsChange >= 0 ? "up" : "down",
      icon: Package,
    },
    {
      title: "Total Products",
      value: topProducts.data ? topProducts.data.length.toString() : '0',
      change: `${analyticsOverview.data?.totalProductsChange || 0}%`,
      trend: analyticsOverview.data?.totalProductsChange >= 0 ? "up" : "down",
      icon: Package,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening with your solar business today.
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary-hover" onClick={handleViewSite}>
          <Eye className="mr-2 h-4 w-4" />
          View Site
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {kpiData.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {kpi.title}
              </CardTitle>
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
              <div className="flex items-center text-xs">
                {kpi.trend === "up" ? (
                  <TrendingUp className="mr-1 h-3 w-3 text-success" />
                ) : (
                  <TrendingDown className="mr-1 h-3 w-3 text-destructive" />
                )}
                <span
                  className={
                    kpi.trend === "up" ? "text-success" : "text-destructive"
                  }
                >
                  {kpi.change}
                </span>
                <span className="ml-1 text-muted-foreground">from last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

       {/* Sales Chart */}
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Sales Overview</CardTitle>
        </CardHeader>
        <CardContent>
          {analyticsOverview.data?.trends ? (
            <AreaChartComponent 
              data={Object.entries(analyticsOverview.data.trends).map(([date, total]) => ({
                _id: date,
                total: total as number,
                count: Math.floor((total as number) / 100) // Estimate count based on revenue
              }))} 
              className="w-full"
            />
          ) : (
            <div className="h-[300px] flex items-center justify-center bg-muted rounded-lg">
              <div className="text-center space-y-2">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground">No sales data available</p>
                <p className="text-xs text-muted-foreground">
                  Expected: trends object with date: revenue format
                </p>
                <p className="text-xs text-muted-foreground">
                  Analytics Data: {JSON.stringify(analyticsOverview.data, null, 2)}
                </p>
              </div>
            </div>
          )}
        </CardContent>
          {/* Order Status Distribution */}
      </Card>
          <Card>
          <CardHeader>
            <CardTitle>Order Status</CardTitle>
            <CardDescription>Current order distribution</CardDescription>
          </CardHeader>
          <CardContent>
            {dashboardData.data?.orderStatus ? (
              <DoughnutChartComponent 
                data={dashboardData.data.orderStatus} 
                className="w-full"
              />
            ) : (
              <div className="h-[300px] flex items-center justify-center bg-muted rounded-lg">
                <div className="text-center space-y-2">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto" />
                  <p className="text-muted-foreground">No order status data available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <Card className="col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Orders</CardTitle>
              <Button variant="outline" size="sm" onClick={handleViewAllOrders}>
                View All
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentOrders.isLoading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.data?.orders?.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.shortCode}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {order.user?.name || 'Unknown Customer'}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {order.orderItems?.[0]?.product?.name || 'Multiple items'}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        ₦{order.totalAmount?.toFixed(2) || '0.00'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Top Selling Products</CardTitle>
          </CardHeader>
          <CardContent>
            {topProducts.isLoading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <div className="space-y-4">
                {topProducts.data?.map((product) => (
                  <div key={product.name} className="flex items-center space-x-4">
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {product.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {product.unitsSold} units sold
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="text-sm font-medium">₦{product.revenue.toLocaleString()}</div>
                      {product.revenueChange >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-success" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-destructive" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

             

                    {/* Sales Performance Section */}
       <div className="grid gap-6">
         <Card>
           <CardHeader>
             <CardTitle>Sales Performance</CardTitle>
             <CardDescription>Revenue and orders on the same chart</CardDescription>
           </CardHeader>
           <CardContent className="overflow-x-auto">
             <div className="min-w-[400px]">
               {salesPerformance.data ? (
                 <DualAxisChartComponent 
                   data={salesPerformance.data} 
                   className="w-full"
                 />
               ) : (
                 <div className="h-[300px] flex items-center justify-center bg-muted rounded-lg">
                   <div className="text-center space-y-2">
                     <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto" />
                     <p className="text-muted-foreground">No sales data available</p>
                   </div>
                 </div>
               )}
             </div>
           </CardContent>
         </Card>
       </div>

       {/* Product Performance Section */}
       <div className="grid gap-6">
         <Card>
           <CardHeader>
             <CardTitle>Product Performance</CardTitle>
             <CardDescription>Top selling solar products by revenue</CardDescription>
           </CardHeader>
           <CardContent className="overflow-x-auto">
             <div className="min-w-[400px]">
               {topProducts.data ? (
                 <ProductPerformanceChartComponent 
                   data={topProducts.data} 
                   className="w-full"
                 />
               ) : (
                 <div className="h-[300px] flex items-center justify-center bg-muted rounded-lg">
                   <div className="text-center space-y-2">
                     <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto" />
                     <p className="text-muted-foreground">No product performance data available</p>
                   </div>
                 </div>
               )}
             </div>
           </CardContent>
         </Card>
       </div>

     
    </div>
  );
}

export default function Dashboard() {
  return (
    <ErrorBoundary>
      <DashboardContent />
    </ErrorBoundary>
  );
}