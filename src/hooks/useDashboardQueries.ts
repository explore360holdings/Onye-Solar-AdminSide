import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { dashboardService } from "@/lib/services/dashboardService";

type Params = { start?: string; end?: string };

export const useDashboardQueries = (params?: Params) => {
  const dashboardData = useQuery({
    queryKey: ["dashboard", "data"],
    queryFn: () => dashboardService.getDashboardData(),
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const analyticsOverview = useQuery({
    queryKey: ["dashboard", "analytics", params?.start, params?.end],
    queryFn: () => dashboardService.getAnalyticsOverview(params),
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const topProducts = useQuery({
    queryKey: ["dashboard", "top-products"],
    queryFn: () => dashboardService.getTopProducts(),
    staleTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const salesPerformance = useQuery({
    queryKey: ["dashboard", "sales-performance"],
    queryFn: () => dashboardService.getSalesPerformance(),
    staleTime: 15 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  return { dashboardData, analyticsOverview, topProducts, salesPerformance };
};
