// Payment Configuration for Ghana
export const PAYMENT_CONFIG = {
  // Currency
  CURRENCY: 'GHS',
  CURRENCY_SYMBOL: '₵',
  
  // Payment Gateway Configuration
  PAYSTACK: {
    PUBLIC_KEY: process.env.VITE_PAYSTACK_PUBLIC_KEY || '',
    SECRET_KEY: process.env.VITE_PAYSTACK_SECRET_KEY || '',
    BASE_URL: 'https://api.paystack.co',
    WEBHOOK_SECRET: process.env.VITE_PAYSTACK_WEBHOOK_SECRET || ''
  },
  
  // Mobile Money Providers
  MOBILE_MONEY: {
    MTN: {
      name: 'MTN Mobile Money',
      code: 'mtn',
      ussd: '*170#',
      logo: '/images/mtn-logo.png',
      fee_percentage: 0.01, // 1%
      min_amount: 1.00,
      max_amount: 5000.00
    },
    AIRTEL: {
      name: 'AirtelTigo Money',
      code: 'airtel',
      ussd: '*110#',
      logo: '/images/airtel-logo.png',
      fee_percentage: 0.01, // 1%
      min_amount: 1.00,
      max_amount: 5000.00
    },
    VODAFONE: {
      name: 'Vodafone Cash',
      code: 'vodafone',
      ussd: '*110#',
      logo: '/images/vodafone-logo.png',
      fee_percentage: 0.01, // 1%
      min_amount: 1.00,
      max_amount: 5000.00
    }
  },
  
  // Bank Transfer Configuration
  BANK_TRANSFER: {
    COMPANY_ACCOUNT: {
      bank_name: 'GCB Bank Limited',
      account_number: '1234567890',
      account_name: 'ROREM SERVICES LIMITED',
      branch_code: '001',
      swift_code: 'GCBLGHAC'
    },
    PROCESSING_FEE: 2.00, // Fixed GHS 2 fee
    VERIFICATION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
    SUPPORTED_BANKS: [
      { code: '040', name: 'GCB Bank Limited', swift: 'GCBLGHAC' },
      { code: '130', name: 'Ecobank Ghana Limited', swift: 'ECOCGHAC' },
      { code: '030', name: 'Absa Bank Ghana Limited', swift: 'BARCGHAC' },
      { code: '190', name: 'Stanbic Bank Ghana Limited', swift: 'SBICGHAC' },
      { code: '240', name: 'Fidelity Bank Ghana Limited', swift: 'FBLIGHAC' },
      { code: '340', name: 'CAL Bank Limited', swift: 'CALIGHAC' },
      { code: '200', name: 'United Bank for Africa', swift: 'UNAFGHAC' },
      { code: '120', name: 'Zenith Bank Ghana Limited', swift: 'ZEIBGHAC' }
    ]
  },
  
  // Card Payment Configuration
  CARD_PAYMENT: {
    SUPPORTED_CARDS: ['visa', 'mastercard', 'verve'],
    FEE_PERCENTAGE: 0.025, // 2.5%
    MIN_AMOUNT: 5.00,
    MAX_AMOUNT: 10000.00,
    CURRENCY_CODE: 'GHS'
  },
  
  // Security Configuration
  SECURITY: {
    ENCRYPTION_ALGORITHM: 'aes-256-gcm',
    TOKEN_EXPIRY: 30 * 60 * 1000, // 30 minutes
    MAX_RETRY_ATTEMPTS: 3,
    WEBHOOK_TIMEOUT: 30000, // 30 seconds
    RATE_LIMIT: {
      WINDOW_MS: 15 * 60 * 1000, // 15 minutes
      MAX_REQUESTS: 100
    }
  },
  
  // Fraud Detection
  FRAUD_DETECTION: {
    MAX_DAILY_AMOUNT: 10000.00,
    MAX_TRANSACTION_AMOUNT: 5000.00,
    SUSPICIOUS_PATTERNS: [
      'multiple_failed_attempts',
      'unusual_location',
      'high_frequency_transactions'
    ],
    VERIFICATION_REQUIRED_AMOUNT: 1000.00
  },
  
  // Notification Configuration
  NOTIFICATIONS: {
    SMS: {
      PROVIDER: 'hubtel',
      API_KEY: process.env.VITE_SMS_API_KEY || '',
      SENDER_ID: 'ROREM'
    },
    EMAIL: {
      PROVIDER: 'sendgrid',
      API_KEY: process.env.VITE_EMAIL_API_KEY || '',
      FROM_EMAIL: 'payments@rorem.com'
    }
  },
  
  // Reconciliation Configuration
  RECONCILIATION: {
    BATCH_SIZE: 100,
    RETRY_INTERVAL: 5 * 60 * 1000, // 5 minutes
    MAX_RETRIES: 5,
    SETTLEMENT_DELAY: 24 * 60 * 60 * 1000 // 24 hours
  }
};

// Payment Status Definitions
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
} as const;

// Payment Method Definitions
export const PAYMENT_METHODS = {
  MOBILE_MONEY: 'mobile_money',
  BANK_TRANSFER: 'bank_transfer',
  CARD_PAYMENT: 'card_payment'
} as const;

// Error Codes
export const PAYMENT_ERROR_CODES = {
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS',
  INVALID_PHONE_NUMBER: 'INVALID_PHONE_NUMBER',
  NETWORK_ERROR: 'NETWORK_ERROR',
  TRANSACTION_TIMEOUT: 'TRANSACTION_TIMEOUT',
  INVALID_CARD: 'INVALID_CARD',
  CARD_EXPIRED: 'CARD_EXPIRED',
  FRAUD_DETECTED: 'FRAUD_DETECTED',
  DAILY_LIMIT_EXCEEDED: 'DAILY_LIMIT_EXCEEDED',
  BANK_TRANSFER_FAILED: 'BANK_TRANSFER_FAILED',
  WEBHOOK_VERIFICATION_FAILED: 'WEBHOOK_VERIFICATION_FAILED'
} as const;

// Validation Rules
export const VALIDATION_RULES = {
  PHONE_NUMBER: {
    GHANA_REGEX: /^(\+233|0)[2-9][0-9]{8}$/,
    MIN_LENGTH: 10,
    MAX_LENGTH: 13
  },
  CARD_NUMBER: {
    MIN_LENGTH: 13,
    MAX_LENGTH: 19,
    LUHN_CHECK: true
  },
  CVV: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 4
  },
  AMOUNT: {
    MIN: 1.00,
    MAX: 50000.00,
    DECIMAL_PLACES: 2
  }
};