import { useState, useCallback } from 'react';
import { paymentService } from '../services/paymentService';
import { PaymentRequest, PaymentGatewayResponse } from '../types/payment';
import { PaymentValidator } from '../utils/paymentValidation';

interface UsePaymentOptions {
  onSuccess?: (response: PaymentGatewayResponse) => void;
  onError?: (error: string) => void;
  onStatusChange?: (status: string) => void;
}

export const usePayment = (options: UsePaymentOptions = {}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentRequest, setPaymentRequest] = useState<PaymentRequest | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string>('idle');

  // Create payment request
  const createPaymentRequest = useCallback(async (
    serviceRequestId: string,
    amount: number,
    description: string,
    metadata: any
  ) => {
    try {
      setLoading(true);
      setError(null);
      
      const request = await paymentService.createPaymentRequest(
        serviceRequestId,
        amount,
        description,
        metadata
      );
      
      setPaymentRequest(request);
      setPaymentStatus('created');
      options.onStatusChange?.('created');
      
      return request;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create payment request';
      setError(errorMessage);
      options.onError?.(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [options]);

  // Process mobile money payment
  const processMobileMoneyPayment = useCallback(async (
    paymentRequestId: string,
    phoneNumber: string,
    provider: string
  ) => {
    try {
      setLoading(true);
      setError(null);
      setPaymentStatus('processing');
      options.onStatusChange?.('processing');

      // Validate input
      const validation = PaymentValidator.validateMobileMoneyPayment({
        phoneNumber,
        provider,
        amount: paymentRequest?.amount || 0
      });

      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      const response = await paymentService.processMobileMoneyPayment(
        paymentRequestId,
        phoneNumber,
        provider
      );

      if (response.success) {
        setPaymentStatus('pending_approval');
        options.onStatusChange?.('pending_approval');
        options.onSuccess?.(response);
      } else {
        throw new Error(response.error?.message || 'Payment failed');
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Mobile money payment failed';
      setError(errorMessage);
      setPaymentStatus('failed');
      options.onStatusChange?.('failed');
      options.onError?.(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [paymentRequest, options]);

  // Process bank transfer payment
  const processBankTransferPayment = useCallback(async (
    paymentRequestId: string,
    transferType: 'manual' | 'automated',
    bankDetails?: any
  ) => {
    try {
      setLoading(true);
      setError(null);
      setPaymentStatus('processing');
      options.onStatusChange?.('processing');

      const response = await paymentService.processBankTransferPayment(
        paymentRequestId,
        transferType,
        bankDetails
      );

      if (response.success) {
        setPaymentStatus('pending_transfer');
        options.onStatusChange?.('pending_transfer');
        options.onSuccess?.(response);
      } else {
        throw new Error(response.error?.message || 'Bank transfer setup failed');
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Bank transfer failed';
      setError(errorMessage);
      setPaymentStatus('failed');
      options.onStatusChange?.('failed');
      options.onError?.(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [options]);

  // Process card payment
  const processCardPayment = useCallback(async (
    paymentRequestId: string,
    cardDetails: any
  ) => {
    try {
      setLoading(true);
      setError(null);
      setPaymentStatus('processing');
      options.onStatusChange?.('processing');

      // Validate card details
      const validation = PaymentValidator.validateCardPayment({
        ...cardDetails,
        amount: paymentRequest?.amount || 0
      });

      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      const response = await paymentService.processCardPayment(
        paymentRequestId,
        cardDetails
      );

      if (response.success) {
        setPaymentStatus('processing');
        options.onStatusChange?.('processing');
        options.onSuccess?.(response);
      } else {
        throw new Error(response.error?.message || 'Card payment failed');
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Card payment failed';
      setError(errorMessage);
      setPaymentStatus('failed');
      options.onStatusChange?.('failed');
      options.onError?.(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [paymentRequest, options]);

  // Verify payment status
  const verifyPayment = useCallback(async (reference: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await paymentService.verifyPayment(reference);

      if (response.success) {
        setPaymentStatus('completed');
        options.onStatusChange?.('completed');
        options.onSuccess?.(response);
      } else {
        setPaymentStatus('failed');
        options.onStatusChange?.('failed');
        setError(response.message);
        options.onError?.(response.message);
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment verification failed';
      setError(errorMessage);
      setPaymentStatus('failed');
      options.onStatusChange?.('failed');
      options.onError?.(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [options]);

  // Poll payment status
  const pollPaymentStatus = useCallback(async (
    reference: string,
    maxAttempts: number = 30,
    interval: number = 10000
  ) => {
    let attempts = 0;

    const poll = async (): Promise<PaymentGatewayResponse> => {
      try {
        const response = await paymentService.verifyPayment(reference);
        
        if (response.success && response.status === 'completed') {
          setPaymentStatus('completed');
          options.onStatusChange?.('completed');
          options.onSuccess?.(response);
          return response;
        }
        
        if (response.status === 'failed') {
          setPaymentStatus('failed');
          options.onStatusChange?.('failed');
          const errorMessage = 'Payment failed';
          setError(errorMessage);
          options.onError?.(errorMessage);
          return response;
        }

        attempts++;
        if (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, interval));
          return poll();
        } else {
          const timeoutError = 'Payment verification timeout';
          setError(timeoutError);
          setPaymentStatus('timeout');
          options.onStatusChange?.('timeout');
          options.onError?.(timeoutError);
          throw new Error(timeoutError);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Payment verification failed';
        setError(errorMessage);
        setPaymentStatus('failed');
        options.onStatusChange?.('failed');
        options.onError?.(errorMessage);
        throw err;
      }
    };

    return poll();
  }, [options]);

  // Reset payment state
  const resetPayment = useCallback(() => {
    setLoading(false);
    setError(null);
    setPaymentRequest(null);
    setPaymentStatus('idle');
  }, []);

  return {
    // State
    loading,
    error,
    paymentRequest,
    paymentStatus,
    
    // Actions
    createPaymentRequest,
    processMobileMoneyPayment,
    processBankTransferPayment,
    processCardPayment,
    verifyPayment,
    pollPaymentStatus,
    resetPayment,
    
    // Utilities
    formatAmount: (amount: number) => new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
      minimumFractionDigits: 2
    }).format(amount),
    
    validatePhoneNumber: PaymentValidator.validateGhanaPhoneNumber,
    validateCardNumber: PaymentValidator.validateCardNumber,
    formatPhoneNumber: PaymentValidator.formatPhoneNumber,
    formatCardNumber: PaymentValidator.formatCardNumber,
    maskCardNumber: PaymentValidator.maskCardNumber
  };
};