import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { orderService, CreateOrderRequest, PaymentRequest, UpdateOrderRequest } from '@/lib/services/orderService';
import { useToast } from '@/hooks/use-toast';

// Hook to fetch orders
export const useOrders = (params?: {
  page?: number;
  limit?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
}) => {
  return useQuery({
    queryKey: ['orders', params],
    queryFn: async () => {
      console.log('🔍 Fetching orders with params:', params);
      const response = await orderService.getAllOrders(params);
      console.log('📦 Orders response:', response);
      return response;
    },
    retry: (failureCount, error: Error) => {
      // Don't retry on auth errors
      if (error.message.includes('Authentication required')) {
        return false;
      }
      return failureCount < 2;
    },
  });
};

export const useOrderMutations = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Create Order Mutation
  const createOrderMutation = useMutation({
    mutationFn: (data: CreateOrderRequest) => orderService.createOrder(data),
    onSuccess: (data) => {
      toast({
        title: 'Order Created',
        description: 'Your order has been created successfully.',
      });
      // Invalidate and refetch orders
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create order.',
        variant: 'destructive',
      });
    },
  });

  // Pay Order Mutation
  const payOrderMutation = useMutation({
    mutationFn: (data: PaymentRequest) => orderService.payOrder(data),
    onSuccess: (data) => {
      toast({
        title: 'Payment Successful',
        description: 'Your payment has been processed successfully.',
      });
      // Invalidate and refetch orders
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Payment Failed',
        description: error.message || 'Failed to process payment.',
        variant: 'destructive',
      });
    },
  });

  // Update Order Mutation (Admin)
  const updateOrderMutation = useMutation({
    mutationFn: ({ orderId, data }: { orderId: string; data: UpdateOrderRequest }) =>
      orderService.updateOrder(orderId, data),
    onSuccess: (data) => {
      toast({
        title: 'Order Updated',
        description: 'Order has been updated successfully.',
      });
      // Invalidate and refetch orders
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update order.',
        variant: 'destructive',
      });
    },
  });

  // Delete Order Mutation (Admin)
  const deleteOrderMutation = useMutation({
    mutationFn: (orderId: string) => orderService.deleteOrder(orderId),
    onSuccess: (data) => {
      toast({
        title: 'Order Deleted',
        description: 'Order has been deleted successfully.',
      });
      // Invalidate and refetch orders
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete order.',
        variant: 'destructive',
      });
    },
  });

  // Cancel Order Mutation
  const cancelOrderMutation = useMutation({
    mutationFn: (orderId: string) => orderService.cancelOrder(orderId),
    onSuccess: (data) => {
      toast({
        title: 'Order Cancelled',
        description: 'Order has been cancelled successfully.',
      });
      // Invalidate and refetch orders
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to cancel order.',
        variant: 'destructive',
      });
    },
  });

  return {
    createOrderMutation,
    payOrderMutation,
    updateOrderMutation,
    deleteOrderMutation,
    cancelOrderMutation,
  };
}; 