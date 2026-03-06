// types/brand.ts
export interface Brand {
  _id: string;  // MongoDB ID
  name: string;
  description?: string;
  logo: string;
  country?: string;
  website?: string;
  isActive: boolean;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BrandInput {
  name?: string;
  description?: string;
  website?: string;
  country?: string;
  isActive?: boolean;
  logo?: File ; // <- allow either a File or a string URL
}


export interface BrandFilters {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface BrandStats {
  totalProducts: number;
  activeProducts: number;
  totalStock: number;
  lowStockProducts: number;
  outOfStockProducts: number;
}

export interface PaginatedBrands {
  brands: Brand[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
