import { api } from '@/lib/api';

export interface Brand {
  _id: string;
  name: string;
  description?: string;
  logo?: string;
  website?: string;
  country?: string;
  isActive: boolean;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBrandRequest {
  name?: string;
  description?: string;
  website?: string;
  country?: string;
  isActive?: boolean;
  logo?: File; // For file upload
}

export interface UpdateBrandRequest {
  name?: string;
  description?: string;
  website?: string;
  country?: string;
  isActive?: boolean;
  logo?: File; // For file upload
}

export interface BrandFilters {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface BrandsResponse {
  brands: Brand[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface BrandStats {
  totalProducts: number;
  activeProducts: number;
  totalStock: number;
  lowStockProducts: number;
  outOfStockProducts: number;
}

export interface BrandProduct {
  _id: string;
  name: string;
  price: number;
  stock: number;
  category: {
    _id: string;
    name: string;
  };
  createdAt: string;
}

export interface BrandProductsResponse {
  products: BrandProduct[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface BulkUpdateRequest {
  ids: string[];
  updates: {
    isActive?: boolean;
    country?: string;
  };
}

export interface BulkUpdateResponse {
  message: string;
  modifiedCount: number;
}

// Helper function to create FormData for file uploads
const createBrandFormData = (data: CreateBrandRequest | UpdateBrandRequest): FormData => {
  const formData = new FormData();
  
  if (data.name) formData.append('name', data.name);
  if (data.description) formData.append('description', data.description);
  if (data.website) formData.append('website', data.website);
  if (data.country) formData.append('country', data.country);
  if (data.isActive !== undefined) formData.append('isActive', data.isActive.toString());
  if (data.logo) formData.append('logo', data.logo);
  
  return formData;
};

export const brandService = {
  // Get all brands with filtering and pagination
  getAllBrands: (filters?: BrandFilters) => {
    const params = new URLSearchParams();
    
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.search) params.append('search', filters.search);
    if (filters?.isActive !== undefined) params.append('isActive', filters.isActive.toString());
    if (filters?.sortBy) params.append('sortBy', filters.sortBy);
    if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder);
    
    const queryString = params.toString();
    return api.get<BrandsResponse>(`/brands${queryString ? `?${queryString}` : ''}`);
  },
  
  // Get active brands only (for dropdowns, etc.)
  getActiveBrands: () => api.get<Brand[]>('/brands/active'),
  
  // Get brand by ID
  getBrandById: (id: string) => api.get<Brand>(`/brands/${id}`),
  
  // Create brand (with file upload support)
  createBrand: (data: CreateBrandRequest) => {
    const formData = createBrandFormData(data);
    // Don't set Content-Type header - browser will set it automatically with boundary
    return api.post<Brand>('/brands', formData);
  },
  
  // Update brand (with file upload support)
  updateBrand: (id: string, data: UpdateBrandRequest) => {
    const formData = createBrandFormData(data);
    // Don't set Content-Type header - browser will set it automatically with boundary
    return api.put<Brand>(`/brands/${id}`, formData);
  },
  
  // Delete brand
  deleteBrand: (id: string) => api.delete<{ message: string }>(`/brands/${id}`),
  
  // Get products for a specific brand
  getBrandProducts: (id: string, page?: number, limit?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    
    const queryString = params.toString();
    return api.get<BrandProductsResponse>(`/brands/${id}/products${queryString ? `?${queryString}` : ''}`);
  },
  
  // Get brand statistics (admin only)
  getBrandStats: (id: string) => api.get<BrandStats>(`/brands/${id}/stats`),
  
  // Bulk update brands (admin only)
  bulkUpdateBrands: (data: BulkUpdateRequest) => api.patch<BulkUpdateResponse>('/brands/bulk-update', data),
};