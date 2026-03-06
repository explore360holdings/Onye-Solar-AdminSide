import { api } from '@/lib/api';

export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';

export interface Contact {
  _id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  adminNotes?: string;
  repliedAt?: string;
  repliedBy?: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ContactStats {
  total: number;
  newMessages: number;
  thisMonth: number;
}

export interface ContactsResponse {
  success: boolean;
  contacts: Contact[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  statusCounts: {
    new: number;
    read: number;
    replied: number;
    archived: number;
    total: number;
  };
}

export interface ContactFilters {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export const contactService = {
  // Get all contact messages
  getContactMessages: async (filters?: ContactFilters) => {
    const params = new URLSearchParams();
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.status) params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);

    const queryString = params.toString();
    const response = await api.get<any>(`/contact${queryString ? `?${queryString}` : ''}`);
    return response.data || response;
  },

  // Get single contact message
  getContactMessage: async (id: string) => {
    const response = await api.get<any>(`/contact/${id}`);
    return response.contact || response.data || response;
  },

  // Get contact statistics
  getContactStats: async () => {
    const response = await api.get<any>('/contact/stats');
    return response.stats || response.data || response;
  },

  // Update contact status
  updateContactStatus: (id: string, data: { status: ContactStatus; adminNotes?: string }) =>
    api.patch<any>(`/contact/${id}/status`, data),

  // Reply to contact
  replyToContact: (id: string, replyMessage: string) =>
    api.post<any>(`/contact/${id}/reply`, { replyMessage }),

  // Delete contact message
  deleteContactMessage: (id: string) =>
    api.delete<any>(`/contact/${id}`),
};
