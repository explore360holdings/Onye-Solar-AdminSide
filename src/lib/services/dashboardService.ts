import { api } from '@/lib/api';

// Dashboard Types
export interface DashboardData {
  totalRevenue: number;
  ordersToday: number;
  activeCustomers: number;
  lowStockItems: number;
  salesOverview: Array<{
    _id: string;
    total: number;
    count: number;
  }>;
  orderStatus: {
    Processing: number;
    Shipped: number;
    Delivered: number;
  };
}

export interface AnalyticsOverview {
  totalRevenue: number;
  totalRevenueChange: number;
  aov: number;
  aovChange: number;
  totalCustomers: number;
  totalCustomersChange: number;
  conversionRate: number;
  conversionRateChange: number;
  trends: Record<string, number>;
}

export interface TopProduct {
  name: string;
  unitsSold: number;
  revenue: number;
  revenueChange: number;
}

export interface SalesPerformance {
  period: string;
  revenue: number;
  orders: number;
  avgOrder: number;
}

export const dashboardService = {
  // Get main dashboard data
  getDashboardData: () => 
    api.get<DashboardData>('/dashboard'),
  
  // Get analytics overview with percentage changes
  getAnalyticsOverview: async (params?: { start?: string; end?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.start) searchParams.append('start', params.start);
    if (params?.end) searchParams.append('end', params.end);
    
    const queryString = searchParams.toString();
    const endpoint = `/dashboard/analytics/overview${queryString ? `?${queryString}` : ''}`;
    const response = await api.get<any>(endpoint);
    
    // Handle if response is wrapped in data property
    return response.data || response;
  },
  
  // Get top selling products
  getTopProducts: () => 
    api.get<TopProduct[]>('/dashboard/top-products'),
  
  // Get sales performance (last 6 months)
  getSalesPerformance: () => 
    api.get<SalesPerformance[]>('/dashboard/sales-performance'),
}; 