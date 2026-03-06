import { api } from '@/lib/api';

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export interface UpdateProfileRequest {
  name?: string;
  email?: string;
}

export const userService = {
  // Get user profile
  getUserProfile: () => api.get<UserProfile>('/auth/profile'),

  // Update user profile
  updateUserProfile: (data: UpdateProfileRequest) => 
    api.put<UserProfile>('/auth/profile', data),
};
