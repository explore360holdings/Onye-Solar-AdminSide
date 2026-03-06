import { api } from '@/lib/api';

// Types for Order Items
export interface OrderItem {
  product: string;
  qty: number;
  price: number;
}

export interface OrderItemWithProduct extends Omit<OrderItem, 'product'> {
  product: {
    _id: string;
    name: string;
    image: string;
    price: number;
  };
}

// Types for Addresses
export interface Address {
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

// Types for Order
export interface Order {
  _id: string;
  user: string;
  orderItems: OrderItem[];
  totalAmount: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  paymentMethod: string;
  isPaid: boolean;
  shippingAddress: Address;
  billingAddress: Address;
  createdAt: string;
  updatedAt?: string;
}

// Types for Order with populated product details
export interface OrderWithProducts {
  _id: string;
  orderItems: OrderItemWithProduct[];
  totalAmount: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  isPaid: boolean;
  shippingAddress: Address;
  billingAddress: Address;
  createdAt: string;
  updatedAt?: string;
}

// Types for Admin Order List
export interface AdminOrder {
  _id: string;
  shortCode: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  date: string;
  createdAt?: string;
  status: string;
  total?: number;
  totalAmount?: number;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  billingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  orderItems: Array<{
    product: {
      id: string;
      name: string;
      image: string;
      price: number;
    };
    qty: number;
    price: number;
  }>;
  paymentMethod: string;
  isPaid: boolean;
  paidAt?: string;
  paymentStatus?: string;
}

// Types for Create Order Request
export interface CreateOrderRequest {
  orderItems: OrderItem[];
  totalAmount: number;
  paymentMethod: string;
  shippingAddress: Address;
  billingAddress: Address;
}

// Types for Payment Request
export interface PaymentRequest {
  orderId: string;
  currency: string;
  source: string;
}

// Types for Payment Response
export interface PaymentResponse {
  success: boolean;
  paymentIntent: {
    id: string;
    amount: number;
    currency: string;
    status: string;
  };
  order: {
    id: string;
    status: string;
    paymentStatus: string;
    isPaid: boolean;
    paidAt: string;
  };
}

// Types for Update Order Request (Admin)
export interface UpdateOrderRequest {
  status?: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  paymentStatus?: 'Pending' | 'Completed' | 'Failed';
  orderItems?: OrderItem[];
  totalAmount?: number;
  paymentMethod?: string;
}

// Types for Update Order Response
export interface UpdateOrderResponse {
  _id: string;
  status: string;
  paymentStatus: string;
  updatedAt: string;
}

// Types for Order Details (Admin)
export interface OrderDetails {
  id: string;
  shortCode: string;
  customer: {
    _id: string;
    name: string;
    email: string;
  };
  date: string;
  status: string;
  total: number;
  paymentMethod: string;
  isPaid: boolean;
  paidAt?: string;
  shippingAddress: Address;
  billingAddress: Address;
  orderItems: Array<{
    product: {
      id: string;
      name: string;
      image: string;
      price: number;
    };
    qty: number;
    price: number;
  }>;
}

// Types for Paginated Orders Response
export interface PaginatedOrdersResponse {
  orders: AdminOrder[];
  page: number;
  pages: number;
  totalOrders: number;
}

export const orderService = {
  // Create Order
  createOrder: (data: CreateOrderRequest) => 
    api.post<Order>('/orders', data),
  
  // Get My Orders (User)
  getMyOrders: () => 
    api.get<OrderWithProducts[]>('/orders/myorders'),
  
  // Pay Order
  payOrder: (data: PaymentRequest) => 
    api.post<PaymentResponse>('/orders/pay', data),
  
  // Get All Orders (Admin) - using the filtered endpoint
  getAllOrders: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.status) searchParams.append('status', params.status);
    if (params?.startDate) searchParams.append('startDate', params.startDate);
    if (params?.endDate) searchParams.append('endDate', params.endDate);
    
    const queryString = searchParams.toString();
    const endpoint = `/orders${queryString ? `?${queryString}` : ''}`;
    
    console.log('📦 Orders API Debug:', {
      endpoint,
      params,
      queryString,
      fullUrl: `${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}${endpoint}`
    });
    
    return api.get<any>(endpoint).then((response) => {
      console.log('📦 Raw API Response:', response);
      
      // Check if response is an array (old format) or object (new format)
      if (Array.isArray(response)) {
        console.log('📦 Response is array, transforming to paginated format');
        return {
          orders: response,
          page: params?.page || 1,
          pages: 1,
          totalOrders: response.length
        };
      } else {
        console.log('📦 Response is already paginated format');
        return response;
      }
    });
  },
  
  // Update Order (Admin)
  updateOrder: (orderId: string, data: UpdateOrderRequest) => 
    api.put<UpdateOrderResponse>(`/orders/${orderId}`, data),
  
  // Get Order by ID (Admin)
  getOrderById: (orderId: string) => 
    api.get<OrderDetails>(`/orders/${orderId}`),
  
  // Delete Order (Admin)
  deleteOrder: (orderId: string) => 
    api.delete<{ message: string }>(`/orders/${orderId}`),
  
  // Cancel Order
  cancelOrder: (orderId: string) => 
    api.patch<Order>(`/orders/${orderId}/cancel`, {}),
};
