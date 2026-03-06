import { api } from '@/lib/api';
import { Brand as BrandType } from '@/lib/services/brandService';

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string | { _id: string; name: string }; // Can be string ID or populated object
  stock: number;
  images: string[];
  // 1. Add brand to the Product interface, using BrandType
  brand: Pick<BrandType, '_id' | 'name'>; // Use a subset of BrandType for embedded brand
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  images?: File[];
  // 2. Add brand to CreateProductRequest
  brand: string; // Will send brand ID as a string
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  stock?: number;
  images?: File[];
  // 3. Add brand to UpdateProductRequest
  brand?: string; // Will send brand ID as a string
}

// Add a ProductFilters interface to allow filtering by brand and other criteria
export interface ProductFilters {
  search?: string;
  category?: string;
  brand?: string; // Filter by brand ID
  minPrice?: number;
  maxPrice?: number;
  minStock?: number;
  maxStock?: number;
  // Add pagination if your getAllProducts is paginated
  page?: number;
  limit?: number;
}

export interface BulkDeleteRequest {
  ids: string[];
}

export interface BulkUpdateRequest {
  ids: string[];
  category?: string;
  price?: number;
  // 4. Add brand to BulkUpdateRequest
  brand?: string;
}

export interface BulkUpdateStockRequest {
  ids: string[];
  setTo: number;
}

export interface BulkDeleteResponse {
  message: string;
  count: number;
}

export interface BulkUpdateResponse {
  message: string;
  count: number;
}

export interface BulkUpdateStockResponse {
  message: string;
  count: number;
  lowStockProducts?: Array<{
    name: string;
    stock: number;
  }>;
}

export const productService = {
  // Get all products with optional filters
  getAllProducts: async (filters?: ProductFilters) => {
    const params = new URLSearchParams();

    if (filters?.search) params.append('search', filters.search);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.brand) params.append('brand', filters.brand); // Add brand filter
    if (filters?.minPrice) params.append('minPrice', filters.minPrice.toString());
    if (filters?.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
    if (filters?.minStock) params.append('minStock', filters.minStock.toString());
    if (filters?.maxStock) params.append('maxStock', filters.maxStock.toString());
    // Add pagination params if necessary
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const queryString = params.toString();
    const response = await api.get<any>(`/products${queryString ? `?${queryString}` : ''}`);
    
    // Handle both array response and object with data property
    if (Array.isArray(response)) {
      return response;
    } else if (response?.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response?.products && Array.isArray(response.products)) {
      return response.products;
    }
    return [];
  },

  // Get product by ID
  getProductById: async (id: string) => {
    const response = await api.get<any>(`/products/${id}`);
    return response.data || response;
  },

  // Create product
  createProduct: async (formData: FormData): Promise<Product> => {
    // Ensure the backend expects 'brand' field in formData
    return api.post<Product>('/products', formData);
  },

  // Update product
  updateProduct: async (id: string, formData: FormData): Promise<Product> => {
    // Ensure the backend expects 'brand' field in formData
    return api.put<Product>(`/products/${id}`, formData);
  },

  // Delete product
  deleteProduct: (id: string) => api.delete<{ message: string }>(`/products/${id}`),

  // Get top selling products
  getTopSellingProducts: async () => {
    const response = await api.get<any>('/products/top-selling');
    return Array.isArray(response) ? response : (response.data || []);
  },

  // Get low stock products
  getLowStockProducts: async () => {
    const response = await api.get<any>('/products/low-stock');
    return Array.isArray(response) ? response : (response.data || []);
  },

  // Bulk delete products
  bulkDeleteProducts: (data: BulkDeleteRequest) =>
    api.post<BulkDeleteResponse>('/products/bulk-delete', data),

  // Bulk update products
  bulkUpdateProducts: (data: BulkUpdateRequest) =>
    api.patch<BulkUpdateResponse>('/products/bulk-update', data),

  // Bulk update stock
  bulkUpdateStock: (data: BulkUpdateStockRequest) =>
    api.patch<BulkUpdateStockResponse>('/products/bulk-update-stock', data),
};