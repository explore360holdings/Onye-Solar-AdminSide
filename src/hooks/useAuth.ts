import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';

export const useAuth = () => {
  const auth = useAuthStore();

  useEffect(() => {
    // Initialize authentication on app start
    auth.initializeAuth();
  }, []);

  return auth;
}; 