import { api } from '@/lib/api';

// Transaction Types
export type TransactionStatus =
  | "pending"
  | "processing"
  | "successful"
  | "failed"
  | "cancelled"
  | "refunded"
  | "chargeback"
  | "expired";

export interface ICustomer {
  id: number;
  name: string;
  email: string;
}

export interface IStatusHistory {
  status: TransactionStatus;
  changedAt: string;
}

export interface ITransaction {
  _id: string;
  transactionId: number;
  status: TransactionStatus;
  statusHistory: IStatusHistory[];
  amount: number;
  currency: string;
  reference: string;
  paidAt?: string;
  customer: ICustomer;
  order?: string; // Order ID reference
  createdAt: string;
  updatedAt: string;
}

// Types for Paginated Transactions Response
export interface PaginatedTransactionsResponse {
  transactions: ITransaction[];
  page: number;
  pages: number;
  totalTransactions: number;
}

// Types for Transaction Filters
export interface TransactionFilters {
  page?: number;
  limit?: number;
  status?: TransactionStatus;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export const transactionService = {
  // Get All Transactions with filters
  getAllTransactions: (filters?: TransactionFilters) => {
    const searchParams = new URLSearchParams();
    if (filters?.page) searchParams.append('page', filters.page.toString());
    if (filters?.limit) searchParams.append('limit', filters.limit.toString());
    if (filters?.status) searchParams.append('status', filters.status);
    if (filters?.startDate) searchParams.append('startDate', filters.startDate);
    if (filters?.endDate) searchParams.append('endDate', filters.endDate);
    if (filters?.search) searchParams.append('search', filters.search);

    const queryString = searchParams.toString();
    const endpoint = `/transactions${queryString ? `?${queryString}` : ''}`;

    return api.get<PaginatedTransactionsResponse>(endpoint);
  },

  // Get Transaction by ID
  getTransactionById: (transactionId: string) =>
    api.get<{ success: boolean; transaction: ITransaction }>(`/transactions/${transactionId}`),

  // Update Transaction Status
  updateTransactionStatus: (transactionId: string, status: TransactionStatus) =>
    api.patch<ITransaction>(`/transactions/${transactionId}/status`, { status }),

  // Get Order by ID (for transaction order details)
  getOrderById: (orderId: string) =>
    api.get<any>(`/orders/${orderId}`),
};
