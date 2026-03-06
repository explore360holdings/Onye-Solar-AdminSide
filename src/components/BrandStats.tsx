import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";
import { Brand, BrandStats } from "@/types/brand"; // Import BrandStats from your types
import { useBrandStats} from "@/hooks/useBrandMutation"; 
import {
  Package,
  DollarSign,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// ✅ Register ChartJS plugins
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// ✅ Updated interface to match your actual API response
// ✅ Remove local interface and use the imported BrandStats type
interface BrandStatsProps {
  brands: Brand[];
}

export function BrandStatistic({ brands }: BrandStatsProps) {
  const [selectedBrandId, setSelectedBrandId] = useState<string>("all");

  // ✅ Use the imported BrandStats type
  const { data: stats, isLoading } = useBrandStats(
    selectedBrandId === "all" ? undefined : selectedBrandId
  ) as { data: BrandStats | undefined; isLoading: boolean };

  // ✅ Chart Options
  const barChartOptions: ChartOptions<"bar"> = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true } },
  };

  const lineChartOptions: ChartOptions<"line"> = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true } },
  };

  const doughnutOptions: ChartOptions<"doughnut"> = {
    responsive: true,
    plugins: { legend: { position: "bottom" } },
  };

  // ✅ Chart Data
  const barData = {
    labels: brands.map((b) => b.name),
    datasets: [
      {
        label: "Total Products",
        data: brands.map((b) => b.productCount),
        backgroundColor: "hsl(120, 100%, 25%)",
        borderRadius: 8,
      },
    ],
  };

  const doughnutData = stats
    ? {
        labels: ["Active Stock", "Low Stock", "Out of Stock"],
        datasets: [
          {
            data: [
              stats.activeProducts,
              stats.lowStockProducts,
              stats.outOfStockProducts,
            ],
            backgroundColor: [
              "hsl(120, 100%, 25%)",
              "hsl(48, 95%, 50%)",
              "hsl(0, 84%, 60%)",
            ],
            borderWidth: 0,
          },
        ],
      }
    : { labels: [], datasets: [] };

  const lineData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Revenue Trend",
        data: [65000, 72000, 68000, 85000, 92000, 98000], // ✅ mock data for now
        borderColor: "hsl(120, 100%, 25%)",
        backgroundColor: "hsl(120, 100%, 25%, 0.1)",
        tension: 0.3,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Brands */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Brands</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{brands.length}</div>
            <p className="text-xs text-muted-foreground">
              {brands.filter((b) => b.isActive).length} active
            </p>
          </CardContent>
        </Card>

        {/* Total Products - Now using stats data when available */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.totalProducts ?? brands.reduce((sum, b) => sum + b.productCount, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {selectedBrandId === "all" ? "Across all brands" : "Selected brand"}
            </p>
          </CardContent>
        </Card>

        {/* Total Stock - Now using stats data */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Stock</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {selectedBrandId === "all" 
                ? "Select a brand"
                : stats?.totalStock ?? 0
              }
            </div>
            <p className="text-xs text-muted-foreground">
              {selectedBrandId === "all" 
                ? "Choose a specific brand to view inventory" 
                : "Items in inventory"
              }
            </p>
          </CardContent>
        </Card>

        {/* Revenue (Mock for now) */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦120,000</div>
            <div className="flex items-center text-xs">
              <TrendingUp className="h-3 w-3 text-success mr-1" />
              <span className="text-success">+8.5%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Products per Brand</CardTitle>
            <CardDescription>
              Distribution of products across brands
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Bar data={barData} options={barChartOptions} />
          </CardContent>
        </Card>

        {/* Doughnut Chart */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Stock Distribution</CardTitle>
                <CardDescription>Current inventory status</CardDescription>
              </div>
              <Select
                value={selectedBrandId}
                onValueChange={setSelectedBrandId}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All brands" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All brands</SelectItem>
                  {brands.map((brand) => (
                    <SelectItem key={brand._id} value={brand._id}>
                      {brand.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex h-[300px] items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : stats && selectedBrandId !== "all" ? (
              <Doughnut data={doughnutData} options={doughnutOptions} />
            ) : selectedBrandId === "all" ? (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                Select a specific brand to view stock distribution
              </div>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                Select a brand to view stats
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Line Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Trend</CardTitle>
          <CardDescription>Monthly revenue performance</CardDescription>
        </CardHeader>
        <CardContent>
          <Line data={lineData} options={lineChartOptions} />
        </CardContent>
      </Card>
    </div>
  );
}