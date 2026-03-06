import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService } from '@/lib/services/authService';
import { getAuthToken, removeAuthToken } from '@/lib/api';
import { validateToken } from '@/lib/utils';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'superadmin';
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  clearAuth: () => void;
  checkAuth: () => Promise<boolean>;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      isAuthenticated: false,
      isLoading: false,

      // Actions
      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const user = await authService.login({ email, password });

          // user returned without token, token is already stored by authService
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        try {
          await authService.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          set({
            user: null,
            isAuthenticated: false,
          });
        }
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
      },

      clearAuth: () => {
        removeAuthToken();
        set({
          user: null,
          isAuthenticated: false,
        });
      },

      checkAuth: async () => {
        try {
          const user = await authService.getProfile();
          set({ user, isAuthenticated: true });
          return true;
        } catch (error) {
          set({ user: null, isAuthenticated: false });
          return false;
        }
      },

      initializeAuth: async () => {
        const token = getAuthToken();
        if (token) {
          // Validate token locally first
          const payload = validateToken(token);
          if (!payload) {
            removeAuthToken();
            set({ user: null, isAuthenticated: false });
            return;
          }

          // Try fetching profile
          const isAuthenticated = await get().checkAuth();
          if (!isAuthenticated) {
            removeAuthToken();
          }
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
