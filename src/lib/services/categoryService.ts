import { api } from '@/lib/api';

export interface Category {
  _id: string;
  name: string;
  description?: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
}

export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
}

export const categoryService = {
  // Get all categories
  getAllCategories: () => api.get<Category[]>('/categories'),
  
  // Get category by ID
  getCategoryById: (id: string) => api.get<Category>(`/categories/${id}`),
  
  // Create category
  createCategory: (data: CreateCategoryRequest) => api.post<Category>('/categories', data),
  
  // Update category
  updateCategory: (id: string, data: UpdateCategoryRequest) => api.put<Category>(`/categories/${id}`, data),
  
  // Delete category
  deleteCategory: (id: string) => api.delete<{ message: string }>(`/categories/${id}`),
}; 