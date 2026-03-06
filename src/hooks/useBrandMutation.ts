import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  brandService,
  CreateBrandRequest,
  UpdateBrandRequest,
  BrandFilters,
  BulkUpdateRequest
} from '@/lib/services/brandService';
import { toast } from '@/hooks/use-toast';
import { BrandStats, Brand } from '@/types/brand';

// ------------------------
// Query Keys
// ------------------------
export const brandKeys = {
  all: ['brands'] as const,
  lists: () => [...brandKeys.all, 'list'] as const,
  list: (filters?: BrandFilters) => [...brandKeys.lists(), filters] as const,
  details: () => [...brandKeys.all, 'detail'] as const,
  detail: (id: string) => [...brandKeys.details(), id] as const,
  products: (id: string) => [...brandKeys.all, 'products', id] as const,
  stats: (id: string) => [...brandKeys.all, 'stats', id] as const,
  active: () => [...brandKeys.all, 'active'] as const
};

// ------------------------
// Queries
// ------------------------

// Paginated list of brands
export function useBrands(filters?: BrandFilters) {
  return useQuery({
    queryKey: brandKeys.list(filters),
    queryFn: () => brandService.getAllBrands(filters)
  }) as {
    data: { brands: Brand[]; pagination: { page: number; limit: number; total: number; pages: number } } | undefined;
    isLoading: boolean;
    isError: boolean;
  };
}

// Active brands only
export function useActiveBrands() {
  return useQuery({
    queryKey: brandKeys.active(),
    queryFn: brandService.getActiveBrands
  }) as { data: Brand[] | undefined; isLoading: boolean; isError: boolean };
}

// Single brand by ID
export function useBrand(id: string) {
  return useQuery({
    queryKey: brandKeys.detail(id),
    queryFn: () => brandService.getBrandById(id),
    enabled: !!id
  }) as { data: Brand | undefined; isLoading: boolean; isError: boolean };
}

// Brand products with pagination
export function useBrandProducts(id: string, page?: number, limit?: number) {
  return useQuery({
    queryKey: brandKeys.products(id),
    queryFn: () => brandService.getBrandProducts(id, page, limit),
    enabled: !!id
  }) as {
    data: { products: any[]; pagination: { page: number; limit: number; total: number; pages: number } } | undefined;
    isLoading: boolean;
    isError: boolean;
  };
}

// Brand statistics
export function useBrandStats(id?: string) {
  return useQuery<BrandStats>({
    queryKey: brandKeys.stats(id || ''),
    queryFn: () => brandService.getBrandStats(id!),
    enabled: !!id
  });
}

// ------------------------
// Mutations
// ------------------------

// Create brand
export function useCreateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBrandRequest) => brandService.createBrand(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandKeys.lists() });
      queryClient.invalidateQueries({ queryKey: brandKeys.active() });
      toast({
        title: 'Brand created',
        description: 'Brand has been created successfully.'
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to create brand',
        description: error.message,
        variant: 'destructive'
      });
    }
  });
}

// Update brand
export function useUpdateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateBrandRequest }) =>
      brandService.updateBrand(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: brandKeys.lists() });
      queryClient.invalidateQueries({ queryKey: brandKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: brandKeys.active() });
      queryClient.invalidateQueries({ queryKey: brandKeys.stats(id) });
      toast({
        title: 'Brand updated',
        description: 'Brand has been updated successfully.'
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to update brand',
        description: error.message,
        variant: 'destructive'
      });
    }
  });
}

// Delete brand
export function useDeleteBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandService.deleteBrand(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: brandKeys.lists() });
      queryClient.invalidateQueries({ queryKey: brandKeys.active() });
      toast({
        title: 'Brand deleted',
        description: 'Brand has been deleted successfully.'
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to delete brand',
        description: error.message,
        variant: 'destructive'
      });
    }
  });
}

// Bulk update brands
export function useBulkUpdateBrands() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: BulkUpdateRequest) => brandService.bulkUpdateBrands(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: brandKeys.lists() });
      queryClient.invalidateQueries({ queryKey: brandKeys.active() });
      toast({
        title: 'Brands updated',
        description: `${data.modifiedCount} brand(s) updated successfully.`
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to update brands',
        description: error.message,
        variant: 'destructive'
      });
    }
  });
}
