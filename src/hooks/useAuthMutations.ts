import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/authStore';
import { authService, LoginRequest, RegisterRequest } from '@/lib/services/authService';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

export function useLogin() {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();

  return useMutation({
    mutationFn: authService.login,
    retry: (failureCount, error: Error) => {
      // Don't retry on rate limiting or auth errors
      if (error.message.includes('Too many requests') || 
          error.message.includes('Authentication required') ||
          error.message.includes('Invalid credentials')) {
        return false;
      }
      // Retry up to 2 times for other errors
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    onSuccess: (user) => {
      setUser(user);
      toast({
        title: 'Login successful',
        description: `Welcome back, ${user.name}!`,
      });
      navigate('/admin');
    },
    onError: (error: Error) => {
      // Handle specific error types
      if (error.message.includes('Too many requests')) {
        toast({
          title: 'Rate limited',
          description: error.message,
          variant: 'destructive',
        });
      } else if (error.message.includes('Invalid credentials')) {
        toast({
          title: 'Login failed',
          description: 'Invalid email or password. Please try again.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Login failed',
          description: error.message,
          variant: 'destructive',
        });
      }
    },
  });
}

export function useRegister() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authService.register,
    retry: (failureCount, error: Error) => {
      // Don't retry on rate limiting or validation errors
      if (error.message.includes('Too many requests') || 
          error.message.includes('already exists') ||
          error.message.includes('validation')) {
        return false;
      }
      // Retry up to 2 times for other errors
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    onSuccess: (data) => {
      toast({
        title: 'Registration successful',
        description: data.message || 'Please check your email to verify your account.',
      });
      navigate('/');
    },
    onError: (error: Error) => {
      if (error.message.includes('Too many requests')) {
        toast({
          title: 'Rate limited',
          description: error.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Registration failed',
          description: error.message,
          variant: 'destructive',
        });
      }
    },
  });
}

export function useLogout() {
  const navigate = useNavigate();
  const { clearAuth } = useAuthStore();

  return useMutation({
    mutationFn: authService.logout,
    retry: false, // Don't retry logout
    onSuccess: () => {
      clearAuth();
      toast({
        title: 'Logged out',
        description: 'You have been successfully logged out.',
      });
      navigate('/');
    },
    onError: () => {
      // Even if logout API fails, clear local auth
      clearAuth();
      navigate('/');
    },
  });
}

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: authService.getProfile,
    enabled: useAuthStore.getState().isAuthenticated,
    retry: (failureCount, error: Error) => {
      // Don't retry on auth errors
      if (error.message.includes('Authentication required')) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

export function useCheckAuth() {
  const { checkAuth } = useAuthStore();
  
  return useQuery({
    queryKey: ['checkAuth'],
    queryFn: checkAuth,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
} 