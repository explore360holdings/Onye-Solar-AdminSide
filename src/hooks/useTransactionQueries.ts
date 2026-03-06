import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionService, TransactionFilters, TransactionStatus } from '@/lib/services/transactionService';
import { toast } from '@/hooks/use-toast';

// Hook for fetching transactions with filters
export const useTransactions = (filters?: TransactionFilters) => {
  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => transactionService.getAllTransactions(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Hook for fetching a single transaction
export const useTransaction = (transactionId: string) => {
  return useQuery({
    queryKey: ['transaction', transactionId],
    queryFn: () => transactionService.getTransactionById(transactionId),
    enabled: !!transactionId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook for transaction mutations
export const useTransactionMutations = () => {
  const queryClient = useQueryClient();

  // Update Transaction Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ transactionId, status }: { transactionId: string; status: TransactionStatus }) =>
      transactionService.updateTransactionStatus(transactionId, status),
    onSuccess: () => {
      toast({
        title: 'Transaction Updated',
        description: 'Transaction status has been updated successfully.',
      });
      // Invalidate and refetch transactions
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update transaction status.',
        variant: 'destructive',
      });
    },
  });

  return {
    updateStatusMutation,
  };
};
