import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  productService,
  Product, // Import Product type for useProducts return
  ProductFilters, // Import ProductFilters for the useProducts hook
  CreateProductRequest,
  UpdateProductRequest,
  BulkDeleteRequest,
  BulkUpdateRequest,
  BulkUpdateStockRequest,
} from '@/lib/services/productService';
import { toast } from '@/hooks/use-toast';

// Query Keys
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  // 1. Update productKeys.list to accept ProductFilters
  list: (filters?: ProductFilters) => [...productKeys.lists(), filters] as const, // Changed to accept ProductFilters object
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  topSelling: () => [...productKeys.all, 'top-selling'] as const,
  lowStock: () => [...productKeys.all, 'low-stock'] as const,
};

// Get all products with optional filters
// 2. Update useProducts to accept ProductFilters and pass them to service
export function useProducts(filters?: ProductFilters) {
  return useQuery<Product[]>({ // Explicitly type the data returned
    queryKey: productKeys.list(filters), // Use the updated query key
    queryFn: () => productService.getAllProducts(filters), // Pass filters to the service
  });
}

// Get product by ID
export function useProduct(id: string) {
  return useQuery<Product>({ // Explicitly type the data returned
    queryKey: productKeys.detail(id),
    queryFn: () => productService.getProductById(id),
    enabled: !!id,
  });
}

// Get top selling products
export function useTopSellingProducts() {
  return useQuery<Product[]>({ // Explicitly type the data returned
    queryKey: productKeys.topSelling(),
    queryFn: productService.getTopSellingProducts,
  });
}

// Get low stock products
export function useLowStockProducts() {
  return useQuery<Product[]>({ // Explicitly type the data returned
    queryKey: productKeys.lowStock(),
    queryFn: productService.getLowStockProducts,
  });
}

// Create product mutation
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    // mutationFn now expects FormData directly, as defined in productService
    mutationFn: (formData: FormData) => productService.createProduct(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      // Potentially invalidate brand-related queries if product count affects brand stats
      // queryClient.invalidateQueries({ queryKey: brandKeys.stats(brandId) }); // Need brandId here
      toast({
        title: 'Product created',
        description: 'Product has been created successfully.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to create product',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// Update product mutation
export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    // mutationFn still takes { id, data: FormData }
    mutationFn: ({ id, data }: { id: string; data: FormData }) =>
      productService.updateProduct(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: productKeys.detail(id) });
      // Potentially invalidate brand-related queries if product count affects brand stats
      // queryClient.invalidateQueries({ queryKey: brandKeys.stats(oldBrandId) });
      // queryClient.invalidateQueries({ queryKey: brandKeys.stats(newBrandId) });
      toast({
        title: 'Product updated',
        description: 'Product has been updated successfully.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to update product',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// Delete product mutation
export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: productService.deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      // Potentially invalidate brand-related queries if product count affects brand stats
      // queryClient.invalidateQueries({ queryKey: brandKeys.stats(brandId) });
      toast({
        title: 'Product deleted',
        description: 'Product has been deleted successfully.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to delete product',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// Bulk delete products mutation
export function useBulkDeleteProducts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: productService.bulkDeleteProducts,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      // Potentially invalidate brand-related queries for affected brands
      // queryClient.invalidateQueries({ queryKey: brandKeys.lists() });
      toast({
        title: 'Products deleted',
        description: `${data.count} products have been deleted successfully.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to delete products',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// Bulk update products mutation
export function useBulkUpdateProducts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: productService.bulkUpdateProducts,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      // Invalidate specific brand stats if brand was updated in bulk
      // queryClient.invalidateQueries({ queryKey: brandKeys.stats(affectedBrandId) });
      toast({
        title: 'Products updated',
        description: `${data.count} products have been updated successfully.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to update products',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}

// Bulk update stock mutation
export function useBulkUpdateStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: productService.bulkUpdateStock,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: productKeys.lowStock() });
      // Potentially invalidate brand-related queries if stock changes affect brand stats
      // queryClient.invalidateQueries({ queryKey: brandKeys.stats(brandId) });

      let description = `${data.count} products have been updated successfully.`;
      if (data.lowStockProducts && data.lowStockProducts.length > 0) {
        description += ` ${data.lowStockProducts.length} products are now low in stock.`;
      }

      toast({
        title: 'Stock updated',
        description,
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to update stock',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}