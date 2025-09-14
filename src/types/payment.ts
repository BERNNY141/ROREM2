// Payment System Types for Ghana
export interface PaymentMethod {
  id: string;
  type: 'mobile_money' | 'bank_transfer' | 'card_payment';
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
  processingFee: number; // in GHS
  processingTime: string;
}

export interface MobileMoneyProvider {
  id: string;
  name: string;
  code: string;
  logo: string;
  ussd: string;
  apiEndpoint?: string;
}

export interface BankDetails {
  id: string;
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  branchCode?: string;
  swiftCode?: string;
}

export interface PaymentRequest {
  id: string;
  serviceRequestId: string;
  userId: string;
  providerId: string;
  amount: number; // in GHS
  currency: 'GHS';
  paymentMethod: PaymentMethod['type'];
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  description: string;
  metadata: {
    serviceName: string;
    providerName: string;
    serviceDate: string;
    location: string;
  };
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  failureReason?: string;
}

export interface MobileMoneyPayment {
  paymentRequestId: string;
  provider: string; // 'mtn', 'airtel', 'vodafone', 'tigo'
  phoneNumber: string;
  network: string;
  reference: string;
  transactionId?: string;
  status: 'initiated' | 'pending_approval' | 'approved' | 'declined' | 'timeout';
}

export interface BankTransferPayment {
  paymentRequestId: string;
  transferType: 'manual' | 'automated';
  bankDetails: BankDetails;
  reference: string;
  transactionId?: string;
  proofOfPayment?: string; // file URL for manual transfers
  verificationStatus: 'pending' | 'verified' | 'rejected';
}

export interface CardPayment {
  paymentRequestId: string;
  cardType: 'visa' | 'mastercard' | 'verve';
  last4Digits: string;
  expiryMonth: number;
  expiryYear: number;
  cardholderName: string;
  billingAddress: {
    street: string;
    city: string;
    region: string;
    postalCode?: string;
    country: string;
  };
  gatewayReference: string;
  authorizationCode?: string;
}

export interface PaymentGatewayResponse {
  success: boolean;
  transactionId: string;
  reference: string;
  status: string;
  message: string;
  data?: any;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface PaymentWebhook {
  id: string;
  paymentRequestId: string;
  event: 'payment.initiated' | 'payment.pending' | 'payment.success' | 'payment.failed' | 'payment.cancelled';
  data: any;
  signature: string;
  timestamp: Date;
  processed: boolean;
}