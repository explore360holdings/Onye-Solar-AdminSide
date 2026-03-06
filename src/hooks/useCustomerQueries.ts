import { useQuery } from '@tanstack/react-query';
import { customerService, CustomerAnalytics, CustomerListResponse, CustomerProfile, CustomerOrderHistoryResponse } from '@/lib/services/customerService';
import { dashboardService, AnalyticsOverview } from '@/lib/services/dashboardService';

export const useCustomerAnalytics = () => {
  return useQuery({
    queryKey: ['customers', 'analytics'],
    queryFn: () => customerService.getCustomerAnalytics(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useDashboardAnalytics = (params?: { start?: string; end?: string }) => {
  return useQuery({
    queryKey: ['dashboard', 'analytics', params],
    queryFn: () => dashboardService.getAnalyticsOverview(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCustomers = (params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}) => {
  return useQuery({
    queryKey: ['customers', 'list', params],
    queryFn: () => customerService.getAllCustomers(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useCustomerProfile = (id: string) => {
  return useQuery({
    queryKey: ['customers', 'profile', id],
    queryFn: () => customerService.getCustomerProfile(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCustomerOrderHistory = (
  id: string, 
  params?: {
    page?: number;
    limit?: number;
    status?: string;
  }
) => {
  return useQuery({
    queryKey: ['customers', 'orders', id, params],
    queryFn: () => customerService.getCustomerOrderHistory(id, params),
    enabled: !!id,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};
