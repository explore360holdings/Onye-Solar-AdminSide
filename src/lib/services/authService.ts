import { api, setAuthToken, removeAuthToken } from '@/lib/api';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'superadmin';
  token: string;  // ✅ match backend
  message?: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  _id: string;
  name: string;
  email: string;
  role: 'user';
  message: string;
}

export interface ProfileResponse {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'superadmin';
}

export const authService = {
  // Register user
  register: (data: RegisterRequest) =>
    api.post<RegisterResponse>('/auth/register', data),

  // Login user
  login: async (data: LoginRequest): Promise<Omit<LoginResponse, 'token'>> => {
    const response = await api.post<LoginResponse>('/auth/login', data);

    // Store token in localStorage
    if (response.token) {
      setAuthToken(response.token);
    }

    // Return user data without token
    const { token, ...userData } = response;
    return userData;
  },

  // Logout
  logout: async () => {
    try {
      await api.post('/auth/logout', {});
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      removeAuthToken();
    }
  },

  // Get user profile
  getProfile: () => api.get<ProfileResponse>('/auth/profile'),

  // Update profile
  updateProfile: (data: Partial<ProfileResponse>) =>
    api.put<ProfileResponse>('/auth/profile', data),

  // Change password
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post<{ message: string }>('/auth/change-password', data),

  // Verify email
  verifyEmail: (data: { email: string; token: string }) =>
    api.post<{ message: string }>('/auth/verify-email', data),

  // Forgot password
  forgotPassword: (data: { email: string }) =>
    api.post<{ message: string }>('/auth/forgot-password', data),

  // Reset password
  resetPassword: (data: { email: string; token: string; password: string }) =>
    api.post<{ message: string }>('/auth/reset-password', data),
};
