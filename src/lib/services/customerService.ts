import { api } from '@/lib/api';

// Customer Analytics Types based on actual API response
export interface CustomerAnalytics {
  totalCustomers: number;
  vipCustomers: number;
  newThisMonth: number;
  avgOrderValue: number;
  customers: CustomerDetail[];
}

export interface CustomerDetail {
  _id: string;
  name: string;
  email: string;
  totalSpend: number;
  orderCount: number;
  aov: number;
  lastOrderDate: string;
  recencyScore: number;
  frequencyScore: number;
  monetaryScore: number;
  rfm: string;
}

// Updated Customer interface to match API response
export interface Customer {
  _id: string;
  initials: string;
  name: string;
  email: string;
  phone: string;
  joinedDate: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
  status: string;
  isDeactivated: boolean;
  emailVerified: boolean;
}

export interface CustomerListResponse {
  customers: Customer[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Customer Profile interface
export interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
    emailVerified: boolean;
  address: {
    _id: string;
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    isDefault: boolean;
  };
  createdAt: string;
  isDeactivated: boolean;
  totalOrders: number;
  totalSpent: number;
  recentOrders: {
    orderId: string;
    date: string;
    total: number;
    status: string;
  
  }[];
}

// Order History interfaces
export interface OrderItem {
  product: {
    _id: string;
    name: string;
    image: string;
    price: number;
  };
  quantity: number;
  price: number;
  total: number;
}

export interface CustomerOrder {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  isPaid: boolean;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

export interface CustomerOrderHistoryResponse {
  customer: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    joinedDate: string;
  };
  orders: CustomerOrder[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Email interfaces
export interface BulkEmailRequest {
  customerIds: string[];
  subject: string;
  html: string;
  template: string;
}

export interface BulkEmailResponse {
  message: string;
  sentCount: number;
  customers: {
    id: string;
    email: string;
    name: string;
  }[];
}

export interface SendEmailRequest {
  to: string;
  subject: string;
  html: string;
}

// Bulk deactivate interface
export interface BulkDeactivateRequest {
  customerIds: string[];
  reason: string;
}

export interface BulkDeactivateResponse {
  message: string;
  deactivatedCount: number;
  reason: string;
}

// Deactivate customer interface
export interface DeactivateCustomerRequest {
  reason: string;
}

export interface DeactivateCustomerResponse {
  message: string;
  customer: {
    _id: string;
    name: string;
    email: string;
    isDeactivated: boolean;
    deactivationReason: string;
    deactivatedAt: string;
  };
}

export const customerService = {
  // Get customer analytics
  getCustomerAnalytics: () => 
    api.get<CustomerAnalytics>('/users/customers/analytics'),
  
  // Get all customers with pagination
  getAllCustomers: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.status) searchParams.append('status', params.status);
    if (params?.search) searchParams.append('search', params.search);
    
    const queryString = searchParams.toString();
    const endpoint = `/users/customers${queryString ? `?${queryString}` : ''}`;
    
    const response = await api.get<any>(endpoint);
    
    // Map the backend response to match our interface
    // Backend might send isEmailVerified, verified, or emailVerified
    if (response.customers) {
      response.customers = response.customers.map((customer: any) => {
        // Get the value from any possible field name
        const verifiedValue = customer.emailVerified ?? customer.isEmailVerified ?? customer.verified;
        
        // Convert string values to boolean if needed
        let emailVerified = false;
        if (typeof verifiedValue === 'boolean') {
          emailVerified = verifiedValue;
        } else if (typeof verifiedValue === 'string') {
          emailVerified = verifiedValue.toLowerCase() === 'true' || verifiedValue.toLowerCase() === 'verified';
        } else if (verifiedValue) {
          emailVerified = true;
        }
        
        return {
          ...customer,
          emailVerified
        };
      });
    }
    
    return response as CustomerListResponse;
  },
  
  // Get customer profile
  getCustomerProfile: async (id: string) => {
    const response = await api.get<any>(`/users/customers/${id}/profile`);
    
    // Map the backend response to match our interface
    // Backend might send isEmailVerified, verified, or emailVerified
    const verifiedValue = response.emailVerified ?? response.isEmailVerified ?? response.verified;
    
    // Convert string values to boolean if needed
    let emailVerified = false;
    if (typeof verifiedValue === 'boolean') {
      emailVerified = verifiedValue;
    } else if (typeof verifiedValue === 'string') {
      emailVerified = verifiedValue.toLowerCase() === 'true' || verifiedValue.toLowerCase() === 'verified';
    } else if (verifiedValue) {
      emailVerified = true;
    }
    
    return {
      ...response,
      emailVerified
    } as CustomerProfile;
  },
  
  // Get customer order history
  getCustomerOrderHistory: (id: string, params?: {
    page?: number;
    limit?: number;
    status?: string;
  }) => {
    const searchParams = new URLSearchParams();
    searchParams.append('userId', id); // Filter orders by user ID
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.status) searchParams.append('status', params.status);
    
    const queryString = searchParams.toString();
    const endpoint = `/orders?${queryString}`;
    
    // Return the same format as the orders endpoint
    return api.get<any>(endpoint).then((response) => {
      // Check if response is an array (old format) or object (new format)
      if (Array.isArray(response)) {
        return {
          orders: response,
          page: params?.page || 1,
          pages: 1,
          totalOrders: response.length
        };
      } else {
        return response;
      }
    });
  },
  
  // Send email to customer
  sendCustomerEmail: (data: SendEmailRequest) => 
    api.post<{ message: string }>('/users/customers/send-email', data),
  
  // Bulk send email
  bulkSendEmail: (data: BulkEmailRequest) => 
    api.post<BulkEmailResponse>('/users/customers/bulk-email', data),
  
  // Bulk deactivate customers
  bulkDeactivateCustomers: (data: BulkDeactivateRequest) => 
    api.post<BulkDeactivateResponse>('/users/bulk-deactivate', data),
  
  // Deactivate customer account
  deactivateCustomer: (id: string, data: DeactivateCustomerRequest) => 
    api.patch<DeactivateCustomerResponse>(`/users/${id}/deactivate`, data),
  
  // Reactivate customer account (if needed)
  reactivateCustomer: (id: string) => 
    api.patch<{ message: string }>(`/users/${id}/reactivate`, {}),
};
