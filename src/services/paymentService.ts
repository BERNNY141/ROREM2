import { supabase } from '../lib/supabase';
import { PaymentRequest, PaymentMethod, MobileMoneyPayment, BankTransferPayment, CardPayment, PaymentGatewayResponse } from '../types/payment';

// Ghana Mobile Money Providers
export const MOBILE_MONEY_PROVIDERS = [
  {
    id: 'mtn',
    name: 'MTN Mobile Money',
    code: 'MTN_MM',
    logo: '/images/mtn-logo.png',
    ussd: '*170#',
    apiEndpoint: import.meta.env.VITE_MTN_MOMO_API_URL
  },
  {
    id: 'airtel',
    name: 'AirtelTigo Money',
    code: 'AIRTEL_MM',
    logo: '/images/airtel-logo.png',
    ussd: '*110#',
    apiEndpoint: import.meta.env.VITE_AIRTEL_MONEY_API_URL
  },
  {
    id: 'vodafone',
    name: 'Vodafone Cash',
    code: 'VODAFONE_CASH',
    logo: '/images/vodafone-logo.png',
    ussd: '*110#',
    apiEndpoint: import.meta.env.VITE_VODAFONE_CASH_API_URL
  }
];

// Ghana Banks for Transfer
export const GHANA_BANKS = [
  { id: 'gcb', name: 'GCB Bank Limited', code: '040', swiftCode: 'GCBLGHAC' },
  { id: 'ecobank', name: 'Ecobank Ghana Limited', code: '130', swiftCode: 'ECOCGHAC' },
  { id: 'absa', name: 'Absa Bank Ghana Limited', code: '030', swiftCode: 'BARCGHAC' },
  { id: 'stanbic', name: 'Stanbic Bank Ghana Limited', code: '190', swiftCode: 'SBICGHAC' },
  { id: 'fidelity', name: 'Fidelity Bank Ghana Limited', code: '240', swiftCode: 'FBLIGHAC' },
  { id: 'cal', name: 'CAL Bank Limited', code: '340', swiftCode: 'CALIGHAC' },
  { id: 'uba', name: 'United Bank for Africa', code: '200', swiftCode: 'UNAFGHAC' },
  { id: 'zenith', name: 'Zenith Bank Ghana Limited', code: '120', swiftCode: 'ZEIBGHAC' }
];

class PaymentService {
  private apiKey: string;
  private baseUrl: string;
  private webhookSecret: string;

  constructor() {
    this.apiKey = import.meta.env.VITE_PAYMENT_API_KEY || '';
    this.baseUrl = import.meta.env.VITE_PAYMENT_API_URL || 'https://api.paystack.co';
    this.webhookSecret = import.meta.env.VITE_PAYMENT_WEBHOOK_SECRET || '';
  }

  // Create payment request after service completion
  async createPaymentRequest(
    serviceRequestId: string,
    amount: number,
    description: string,
    metadata: any
  ): Promise<PaymentRequest> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const paymentRequest: Omit<PaymentRequest, 'id' | 'createdAt' | 'updatedAt'> = {
        serviceRequestId,
        userId: user.id,
        providerId: metadata.providerId,
        amount,
        currency: 'GHS',
        paymentMethod: 'mobile_money', // Default, will be updated when user selects
        status: 'pending',
        description,
        metadata
      };

      const { data, error } = await supabase
        .from('payment_requests')
        .insert([paymentRequest])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating payment request:', error);
      throw error;
    }
  }

  // Process Mobile Money Payment
  async processMobileMoneyPayment(
    paymentRequestId: string,
    phoneNumber: string,
    provider: string
  ): Promise<PaymentGatewayResponse> {
    try {
      // Get payment request details
      const { data: paymentRequest, error } = await supabase
        .from('payment_requests')
        .select('*')
        .eq('id', paymentRequestId)
        .single();

      if (error || !paymentRequest) {
        throw new Error('Payment request not found');
      }

      // Format phone number for Ghana (+233)
      const formattedPhone = this.formatGhanaPhoneNumber(phoneNumber);

      // Prepare payment data based on provider
      const paymentData = {
        amount: paymentRequest.amount * 100, // Convert to pesewas
        currency: 'GHS',
        email: paymentRequest.metadata.userEmail || 'customer@rorem.com',
        mobile_money: {
          phone: formattedPhone,
          provider: provider.toLowerCase()
        },
        reference: `ROREM_${paymentRequestId}_${Date.now()}`,
        callback_url: `${window.location.origin}/payment/callback`,
        metadata: {
          paymentRequestId,
          serviceRequestId: paymentRequest.serviceRequestId,
          custom_fields: [
            {
              display_name: "Service",
              variable_name: "service_name",
              value: paymentRequest.metadata.serviceName
            },
            {
              display_name: "Provider",
              variable_name: "provider_name", 
              value: paymentRequest.metadata.providerName
            }
          ]
        }
      };

      // Call payment gateway API (using Paystack for Ghana)
      const response = await fetch(`${this.baseUrl}/transaction/initialize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(paymentData)
      });

      const result = await response.json();

      if (result.status) {
        // Save mobile money payment details
        const mobileMoneyPayment: Omit<MobileMoneyPayment, 'id'> = {
          paymentRequestId,
          provider,
          phoneNumber: formattedPhone,
          network: provider.toUpperCase(),
          reference: paymentData.reference,
          transactionId: result.data.reference,
          status: 'initiated'
        };

        await supabase
          .from('mobile_money_payments')
          .insert([mobileMoneyPayment]);

        // Update payment request status
        await supabase
          .from('payment_requests')
          .update({ 
            status: 'processing',
            paymentMethod: 'mobile_money',
            updatedAt: new Date().toISOString()
          })
          .eq('id', paymentRequestId);

        return {
          success: true,
          transactionId: result.data.reference,
          reference: paymentData.reference,
          status: 'initiated',
          message: `Mobile Money payment initiated. Please check your phone (${formattedPhone}) and approve the transaction.`,
          data: result.data
        };
      } else {
        throw new Error(result.message || 'Payment initialization failed');
      }
    } catch (error) {
      console.error('Mobile Money payment error:', error);
      return {
        success: false,
        transactionId: '',
        reference: '',
        status: 'failed',
        message: 'Failed to process mobile money payment',
        error: {
          code: 'MOMO_PAYMENT_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error'
        }
      };
    }
  }

  // Process Bank Transfer Payment
  async processBankTransferPayment(
    paymentRequestId: string,
    transferType: 'manual' | 'automated',
    bankDetails?: any
  ): Promise<PaymentGatewayResponse> {
    try {
      const { data: paymentRequest, error } = await supabase
        .from('payment_requests')
        .select('*')
        .eq('id', paymentRequestId)
        .single();

      if (error || !paymentRequest) {
        throw new Error('Payment request not found');
      }

      const reference = `ROREM_BANK_${paymentRequestId}_${Date.now()}`;

      if (transferType === 'manual') {
        // For manual transfers, provide bank details for customer to transfer to
        const roremBankDetails = {
          bankName: 'GCB Bank Limited',
          accountNumber: '1234567890',
          accountName: 'ROREM SERVICES LTD',
          branchCode: '001',
          reference: reference
        };

        const bankTransferPayment: Omit<BankTransferPayment, 'id'> = {
          paymentRequestId,
          transferType: 'manual',
          bankDetails: roremBankDetails,
          reference,
          verificationStatus: 'pending'
        };

        await supabase
          .from('bank_transfer_payments')
          .insert([bankTransferPayment]);

        await supabase
          .from('payment_requests')
          .update({ 
            status: 'processing',
            paymentMethod: 'bank_transfer',
            updatedAt: new Date().toISOString()
          })
          .eq('id', paymentRequestId);

        return {
          success: true,
          transactionId: reference,
          reference,
          status: 'pending_transfer',
          message: 'Please transfer the amount to the provided bank details and upload proof of payment.',
          data: { bankDetails: roremBankDetails }
        };
      } else {
        // Automated bank transfer (would integrate with bank APIs)
        // This is a placeholder for future implementation
        return {
          success: false,
          transactionId: '',
          reference: '',
          status: 'failed',
          message: 'Automated bank transfers not yet supported',
          error: {
            code: 'FEATURE_NOT_AVAILABLE',
            message: 'Automated bank transfers will be available soon'
          }
        };
      }
    } catch (error) {
      console.error('Bank transfer payment error:', error);
      return {
        success: false,
        transactionId: '',
        reference: '',
        status: 'failed',
        message: 'Failed to process bank transfer payment',
        error: {
          code: 'BANK_TRANSFER_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error'
        }
      };
    }
  }

  // Process Card Payment
  async processCardPayment(
    paymentRequestId: string,
    cardDetails: any
  ): Promise<PaymentGatewayResponse> {
    try {
      const { data: paymentRequest, error } = await supabase
        .from('payment_requests')
        .select('*')
        .eq('id', paymentRequestId)
        .single();

      if (error || !paymentRequest) {
        throw new Error('Payment request not found');
      }

      const paymentData = {
        amount: paymentRequest.amount * 100, // Convert to pesewas
        currency: 'GHS',
        email: paymentRequest.metadata.userEmail || 'customer@rorem.com',
        card: {
          number: cardDetails.cardNumber.replace(/\s/g, ''),
          cvv: cardDetails.cvv,
          expiry_month: cardDetails.expiryMonth,
          expiry_year: cardDetails.expiryYear
        },
        reference: `ROREM_CARD_${paymentRequestId}_${Date.now()}`,
        callback_url: `${window.location.origin}/payment/callback`,
        metadata: {
          paymentRequestId,
          serviceRequestId: paymentRequest.serviceRequestId
        }
      };

      const response = await fetch(`${this.baseUrl}/transaction/initialize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(paymentData)
      });

      const result = await response.json();

      if (result.status) {
        // Save card payment details (without sensitive info)
        const cardPayment: Omit<CardPayment, 'id'> = {
          paymentRequestId,
          cardType: this.detectCardType(cardDetails.cardNumber),
          last4Digits: cardDetails.cardNumber.slice(-4),
          expiryMonth: cardDetails.expiryMonth,
          expiryYear: cardDetails.expiryYear,
          cardholderName: cardDetails.cardholderName,
          billingAddress: cardDetails.billingAddress,
          gatewayReference: result.data.reference
        };

        await supabase
          .from('card_payments')
          .insert([cardPayment]);

        await supabase
          .from('payment_requests')
          .update({ 
            status: 'processing',
            paymentMethod: 'card_payment',
            updatedAt: new Date().toISOString()
          })
          .eq('id', paymentRequestId);

        return {
          success: true,
          transactionId: result.data.reference,
          reference: paymentData.reference,
          status: 'processing',
          message: 'Card payment is being processed',
          data: result.data
        };
      } else {
        throw new Error(result.message || 'Card payment initialization failed');
      }
    } catch (error) {
      console.error('Card payment error:', error);
      return {
        success: false,
        transactionId: '',
        reference: '',
        status: 'failed',
        message: 'Failed to process card payment',
        error: {
          code: 'CARD_PAYMENT_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error'
        }
      };
    }
  }

  // Verify payment status
  async verifyPayment(reference: string): Promise<PaymentGatewayResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/transaction/verify/${reference}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();

      if (result.status && result.data.status === 'success') {
        // Update payment request status
        await supabase
          .from('payment_requests')
          .update({ 
            status: 'completed',
            completedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          })
          .eq('id', result.data.metadata.paymentRequestId);

        return {
          success: true,
          transactionId: result.data.reference,
          reference: result.data.reference,
          status: 'completed',
          message: 'Payment completed successfully',
          data: result.data
        };
      } else {
        return {
          success: false,
          transactionId: reference,
          reference,
          status: result.data?.status || 'failed',
          message: result.message || 'Payment verification failed',
          data: result.data
        };
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      return {
        success: false,
        transactionId: reference,
        reference,
        status: 'failed',
        message: 'Failed to verify payment',
        error: {
          code: 'VERIFICATION_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error'
        }
      };
    }
  }

  // Handle webhook notifications
  async handleWebhook(payload: any, signature: string): Promise<boolean> {
    try {
      // Verify webhook signature
      const crypto = await import('crypto');
      const hash = crypto.createHmac('sha512', this.webhookSecret)
        .update(JSON.stringify(payload))
        .digest('hex');

      if (hash !== signature) {
        console.error('Invalid webhook signature');
        return false;
      }

      // Process webhook event
      const { event, data } = payload;

      switch (event) {
        case 'charge.success':
          await this.handleSuccessfulPayment(data);
          break;
        case 'charge.failed':
          await this.handleFailedPayment(data);
          break;
        default:
          console.log(`Unhandled webhook event: ${event}`);
      }

      return true;
    } catch (error) {
      console.error('Webhook handling error:', error);
      return false;
    }
  }

  // Helper methods
  private formatGhanaPhoneNumber(phone: string): string {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Handle different formats
    if (cleaned.startsWith('233')) {
      return `+${cleaned}`;
    } else if (cleaned.startsWith('0')) {
      return `+233${cleaned.substring(1)}`;
    } else if (cleaned.length === 9) {
      return `+233${cleaned}`;
    }
    
    return `+233${cleaned}`;
  }

  private detectCardType(cardNumber: string): 'visa' | 'mastercard' | 'verve' {
    const cleaned = cardNumber.replace(/\s/g, '');
    
    if (cleaned.startsWith('4')) return 'visa';
    if (cleaned.startsWith('5') || cleaned.startsWith('2')) return 'mastercard';
    if (cleaned.startsWith('506') || cleaned.startsWith('650')) return 'verve';
    
    return 'visa'; // default
  }

  private async handleSuccessfulPayment(data: any): Promise<void> {
    const paymentRequestId = data.metadata?.paymentRequestId;
    if (!paymentRequestId) return;

    await supabase
      .from('payment_requests')
      .update({ 
        status: 'completed',
        completedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      .eq('id', paymentRequestId);
  }

  private async handleFailedPayment(data: any): Promise<void> {
    const paymentRequestId = data.metadata?.paymentRequestId;
    if (!paymentRequestId) return;

    await supabase
      .from('payment_requests')
      .update({ 
        status: 'failed',
        failureReason: data.gateway_response || 'Payment failed',
        updatedAt: new Date().toISOString()
      })
      .eq('id', paymentRequestId);
  }
}

export const paymentService = new PaymentService();