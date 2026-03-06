import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { 
  customerService, 
  BulkEmailRequest, 
  BulkDeactivateRequest, 
  DeactivateCustomerRequest,
  SendEmailRequest 
} from '@/lib/services/customerService';

export const useSendCustomerEmail = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: SendEmailRequest) => customerService.sendCustomerEmail(data),
    onSuccess: () => {
      toast({
        title: "Email Sent",
        description: "Email sent successfully to the customer.",
      });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send email",
        variant: "destructive",
      });
    },
  });
};

export const useBulkSendEmail = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: BulkEmailRequest) => customerService.bulkSendEmail(data),
    onSuccess: (data) => {
      toast({
        title: "Bulk Email Sent",
        description: `Email sent to ${data.sentCount} customer(s) successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send bulk email",
        variant: "destructive",
      });
    },
  });
};

export const useBulkDeactivateCustomers = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: BulkDeactivateRequest) => customerService.bulkDeactivateCustomers(data),
    onSuccess: (data) => {
      toast({
        title: "Customers Deactivated",
        description: `${data.deactivatedCount} customer(s) have been deactivated.`,
        variant: "destructive",
      });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to deactivate customers",
        variant: "destructive",
      });
    },
  });
};

export const useDeactivateCustomer = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => 
      customerService.deactivateCustomer(id, { reason }),
    onSuccess: (data) => {
      toast({
        title: "Customer Deactivated",
        description:  "account has been deactivated.",
        variant: "destructive",
      });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to deactivate customer",
        variant: "destructive",
      });
    },
  });
};

export const useReactivateCustomer = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => customerService.reactivateCustomer(id),
    onSuccess: () => {
      toast({
        title: "Customer Reactivated",
        description: "Customer account has been reactivated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to reactivate customer",
        variant: "destructive",
      });
    },
  });
};
