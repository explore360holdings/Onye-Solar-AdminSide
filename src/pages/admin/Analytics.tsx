import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import {
  BarChart3, TrendingUp, TrendingDown, DollarSign, Package, Users, Calendar, Download,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useDashboardQueries } from "@/hooks/useDashboardQueries";
import { Skeleton } from "@/components/ui/skeleton";
import { getRange } from "@/lib/utils/dateRange"; // Assuming you have a utility function to get date ranges

// ---- Chart.js (no Recharts) ----
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  TimeScale,
  Tooltip as ChartTooltip,
  Legend,
  Filler,
  CategoryScale,
} from "chart.js";
import type { ChartOptions } from "chart.js";
import "chartjs-adapter-date-fns";

ChartJS.register(LineElement, PointElement, LinearScale, TimeScale, ChartTooltip, Legend, Filler, CategoryScale);

// ---- local helpers ----
type RangeKey = "7days" | "30days" | "90days" | "1year";
// const getRange = (key: RangeKey) => {
//   const end = new Date();
//   const start = new Date();
//   if (key === "7days") start.setDate(end.getDate() - 6);
//   else if (key === "30days") start.setDate(end.getDate() - 29);
//   else if (key === "90days") start.setDate(end.getDate() - 89);
//   else if (key === "1year") start.setFullYear(end.getFullYear() - 1);
//   const toISO = (d: Date) => d.toISOString().slice(0, 10);
//   return { start: toISO(start), end: toISO(end) };
// };

const fmtCurrency = (n?: number) =>
  typeof n === "number"
    ? n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 })
    : "-";

const ChangePill = ({ value, label = "vs last period" }: { value?: number; label?: string }) => {
  if (typeof value !== "number") return <span className="text-muted-foreground">–</span>;
  const up = value >= 0;
  return (
    <div className="flex items-center text-xs">
      {up ? <TrendingUp className="mr-1 h-3 w-3 text-success" /> : <TrendingDown className="mr-1 h-3 w-3 text-destructive" />}
      <span className={up ? "text-success" : "text-destructive"}>{value.toFixed(1)}%</span>
      <span className="ml-1 text-muted-foreground">{label}</span>
    </div>
  );
};

// Static options
const METRICS = [
  { value: "revenue", label: "Revenue" },
  { value: "orders", label: "Orders" },
  { value: "customers", label: "Customers" },
  { value: "product_sales", label: "Product Sales" },
  { value: "conversion_rate", label: "Conversion Rate" },
];
const DIMENSIONS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "product", label: "Product" },
  { value: "category", label: "Category" },
  { value: "customer_segment", label: "Customer Segment" },
];
const FILTERS = [
  { value: "completed", label: "Completed Orders" },
  { value: "pending", label: "Pending Orders" },
  { value: "vip", label: "VIP Customers" },
];

export default function Analytics() {
  // bind date range and compute {start,end}
  const [timeRange, setTimeRange] = useState<RangeKey>("30days");
  const range = useMemo(() => getRange(timeRange), [timeRange]);

  // queries
  const { analyticsOverview, topProducts, salesPerformance } = useDashboardQueries(range);
  const { data: overview, isLoading: isLoadingOverview } = analyticsOverview;
  const { data: topProductsData, isLoading: isLoadingTop } = topProducts;
  const { data: salesPerfData, isLoading: isLoadingSales } = salesPerformance;

  // Chart.js data (memoized inside component!)
  const trendPoints = useMemo(() => {
    if (!overview?.trends) return [];

    // Handle if trends is an object with date keys
    if (typeof overview.trends === 'object' && !Array.isArray(overview.trends)) {
      return Object.entries(overview.trends).map(([date, revenue]) => ({
        x: date,
        y: typeof revenue === 'number' ? revenue : 0
      }));
    }

    // Handle if trends is already an array
    if (Array.isArray(overview.trends)) {
      return overview.trends.map((item: any) => ({
        x: item.date || item._id || item.x,
        y: item.revenue || item.total || item.y || 0
      }));
    }

    return [];
  }, [overview]);

  const lineData = useMemo(() => ({
    datasets: [
      {
        label: "Revenue",
        data: trendPoints,
        tension: 0.35,
        fill: true,
        borderWidth: 2,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
      },
    ],
  }), [trendPoints]);

  const lineOptions: ChartOptions<"line"> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      parsing: false,
      scales: {
        x: {
          type: "time",
          time: { unit: "day", tooltipFormat: "PPP" },
          ticks: { maxRotation: 0, autoSkip: true },
          grid: { display: false },
        },
        y: {
          beginAtZero: true,
          ticks: {
            callback: (v: any) =>
              typeof v === "number"
                ? v.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 })
                : v,
          },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const val = ctx.parsed.y as number;
              const formatted = val?.toLocaleString(undefined, { style: "currency", currency: "USD" });
              return `Revenue: ${formatted}`;
            },
          },
        },
      },
    }),
    []
  );

  const handleExportReport = () => {
    toast({
      title: "Report Export Started",
      description: "Your analytics report is being generated and will be downloaded shortly.",
    });
  };

  // ----- Custom Report Builder (single metric for now; shadcn Select is single-select) -----
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportForm, setReportForm] = useState({
    metric: "",
    dimension: "",
    filter: "",
    dateFrom: "",
    dateTo: "",
  });
  const [reportResult, setReportResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleBuildCustomReport = () => {
    setReportForm({ metric: "", dimension: "", filter: "", dateFrom: "", dateTo: "" });
    setReportResult(null);
    setIsReportOpen(true);
  };
  const handleReportChange = (field: string, value: any) =>
    setReportForm((f) => ({ ...f, [field]: value }));

  const handleReportSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 800));
      setReportResult({
        columns: ["Date", "Revenue", "Orders"],
        rows: [
          ["2024-01-01", "₦1,000", 12],
          ["2024-01-02", "₦1,500", 18],
        ],
      });
    } catch (err) {
      toast({ title: "Failed to generate report", description: String(err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (type: string) => {
    toast({ title: `Exported as ${type.toUpperCase()}`, description: "(Mock export)" });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics & Reports</h1>
          <p className="text-muted-foreground">Comprehensive insights into your solar business performance</p>
        </div>
        <div className="flex space-x-2">
          <Select value={timeRange} onValueChange={(v) => setTimeRange(v as RangeKey)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 90 days</SelectItem>
              <SelectItem value="1year">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleExportReport}>
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingOverview ? (
              <>
                <Skeleton className="h-7 w-24 mb-2" />
                <Skeleton className="h-4 w-40" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">{fmtCurrency(overview?.totalRevenue)}</div>
                <ChangePill value={overview?.totalRevenueChange} />
              </>
            )}
          </CardContent>
        </Card>

        {/* AOV */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingOverview ? (
              <>
                <Skeleton className="h-7 w-24 mb-2" />
                <Skeleton className="h-4 w-40" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">{fmtCurrency(overview?.aov)}</div>
                <ChangePill value={overview?.aovChange} />
              </>
            )}
          </CardContent>
        </Card>

        {/* Customers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingOverview ? (
              <>
                <Skeleton className="h-7 w-24 mb-2" />
                <Skeleton className="h-4 w-40" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {typeof overview?.totalCustomers === "number" ? overview.totalCustomers.toLocaleString() : "-"}
                </div>
                <ChangePill value={overview?.totalCustomersChange} />
              </>
            )}
          </CardContent>
        </Card>

        {/* Conversion */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingOverview ? (
              <>
                <Skeleton className="h-7 w-24 mb-2" />
                <Skeleton className="h-4 w-40" />
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {typeof overview?.conversionRate === "number" ? `${overview.conversionRate.toFixed(1)}%` : "-"}
                </div>
                <ChangePill value={overview?.conversionRateChange} />
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trends (Chart.js) */}
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle>Revenue Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            {isLoadingOverview ? (
              <Skeleton className="h-full w-full" />
            ) : trendPoints.length > 0 ? (
              <Line data={lineData} options={lineOptions} />
            ) : (
              <div className="h-full flex items-center justify-center bg-muted rounded-lg">
                <div className="text-center space-y-2">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto" />
                  <p className="text-muted-foreground">No revenue data for the selected period</p>
                  <p className="text-sm text-muted-foreground">Complete some orders to see revenue trends</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sales Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Sales Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Period</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Avg Order</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(isLoadingSales ? [] : (salesPerfData ?? [])).map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{item.period}</TableCell>
                    <TableCell>{fmtCurrency(item.revenue)}</TableCell>
                    <TableCell>{item.orders}</TableCell>
                    <TableCell>{fmtCurrency(item.avgOrder)}</TableCell>
                  </TableRow>
                ))}
                {!isLoadingSales && (!salesPerfData || salesPerfData.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      No sales performance data
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(isLoadingTop ? [] : (topProductsData ?? [])).map((product, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {product.unitsSold?.toLocaleString() ?? 0} units sold
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{fmtCurrency(product.revenue)}</p>
                    <p className={product.revenueChange >= 0 ? "text-sm text-success" : "text-sm text-destructive"}>
                      {product.revenueChange >= 0 ? "+" : ""}
                      {product.revenueChange?.toFixed(1)}%
                    </p>
                  </div>
                </div>
              ))}
              {!isLoadingTop && (!topProductsData || topProductsData.length === 0) && (
                <p className="text-sm text-muted-foreground">No top products</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Custom Report Builder */}
      <Card>
        <CardHeader>
          <CardTitle>Custom Report Builder</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center bg-muted rounded-lg">
            <div className="text-center space-y-2">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto" />
              <p className="text-muted-foreground">Custom report builder interface</p>
              <p className="text-sm text-muted-foreground">
                Select metrics, date ranges, and dimensions to create custom reports
              </p>
              <Button variant="outline" className="mt-4" onClick={handleBuildCustomReport}>
                Build Custom Report
              </Button>
            </div>
          </div>
          {reportResult && (
            <div className="space-y-4 mt-6">
              <div className="flex gap-2 mb-2">
                <Button size="sm" variant="outline" onClick={() => handleExport("csv")}>Export CSV</Button>
                <Button size="sm" variant="outline" onClick={() => handleExport("excel")}>Export Excel</Button>
                <Button size="sm" variant="outline" onClick={() => handleExport("pdf")}>Export PDF</Button>
              </div>
              <div className="overflow-x-auto border rounded">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr>
                      {reportResult.columns.map((col: string) => (
                        <th key={col} className="px-4 py-2 border-b bg-muted">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reportResult.rows.map((row: any, i: number) => (
                      <tr key={i}>
                        {row.map((cell: any, j: number) => (
                          <td key={j} className="px-4 py-2 border-b">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Build Custom Report Modal */}
      <Dialog open={isReportOpen} onOpenChange={setIsReportOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Build Custom Report</DialogTitle>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleReportSubmit}>
            <div>
              <label className="block text-sm font-medium mb-1">Metric</label>
              <Select value={reportForm.metric} onValueChange={(val) => handleReportChange("metric", val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a metric" />
                </SelectTrigger>
                <SelectContent>
                  {METRICS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Date Range</label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={reportForm.dateFrom}
                  onChange={(e) => handleReportChange("dateFrom", e.target.value)}
                />
                <span className="self-center">to</span>
                <Input
                  type="date"
                  value={reportForm.dateTo}
                  onChange={(e) => handleReportChange("dateTo", e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Dimension</label>
              <Select value={reportForm.dimension} onValueChange={(val) => handleReportChange("dimension", val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select dimension" />
                </SelectTrigger>
                <SelectContent>
                  {DIMENSIONS.map((d) => (
                    <SelectItem key={d.value} value={d.value}>
                      {d.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Filter (optional)</label>
              <Select value={reportForm.filter} onValueChange={(val) => handleReportChange("filter", val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {FILTERS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {f.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsReportOpen(false)} type="button">
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Generating..." : "Generate Report"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
