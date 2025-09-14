import React, { useState } from 'react';
import { X, CreditCard, Smartphone, Building, AlertCircle, CheckCircle, Upload, Eye, EyeOff } from 'lucide-react';
import { paymentService } from '../services/paymentService';

// Ghana Mobile Money Providers (moved from paymentService to avoid circular imports)
const MOBILE_MONEY_PROVIDERS = [
  {
    id: 'mtn',
    name: 'MTN Mobile Money',
    code: 'MTN_MM',
    logo: '/images/mtn-logo.png',
    ussd: '*170#'
  },
  {
    id: 'airtel',
    name: 'AirtelTigo Money',
    code: 'AIRTEL_MM',
    logo: '/images/airtel-logo.png',
    ussd: '*110#'
  },
  {
    id: 'vodafone',
    name: 'Vodafone Cash',
    code: 'VODAFONE_CASH',
    logo: '/images/vodafone-logo.png',
    ussd: '*110#'
  }
];

// Ghana Banks for Transfer
const GHANA_BANKS = [
  { id: 'gcb', name: 'GCB Bank Limited', code: '040', swiftCode: 'GCBLGHAC' },
  { id: 'ecobank', name: 'Ecobank Ghana Limited', code: '130', swiftCode: 'ECOCGHAC' },
  { id: 'absa', name: 'Absa Bank Ghana Limited', code: '030', swiftCode: 'BARCGHAC' },
  { id: 'stanbic', name: 'Stanbic Bank Ghana Limited', code: '190', swiftCode: 'SBICGHAC' },
  { id: 'fidelity', name: 'Fidelity Bank Ghana Limited', code: '240', swiftCode: 'FBLIGHAC' },
  { id: 'cal', name: 'CAL Bank Limited', code: '340', swiftCode: 'CALIGHAC' },
  { id: 'uba', name: 'United Bank for Africa', code: '200', swiftCode: 'UNAFGHAC' },
  { id: 'zenith', name: 'Zenith Bank Ghana Limited', code: '120', swiftCode: 'ZEIBGHAC' }
];

interface GhanaPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  serviceName: string;
  providerName: string;
  paymentRequestId: string;
  onPaymentComplete: (paymentMethod: string, transactionId: string) => void;
}

const GhanaPaymentModal: React.FC<GhanaPaymentModalProps> = ({
  isOpen,
  onClose,
  amount,
  serviceName,
  providerName,
  paymentRequestId,
  onPaymentComplete,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<'mobile_money' | 'bank_transfer' | 'card_payment'>('mobile_money');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCardDetails, setShowCardDetails] = useState(false);

  // Mobile Money Form State
  const [mobileMoneyForm, setMobileMoneyForm] = useState({
    phoneNumber: '',
    provider: 'mtn'
  });

  // Bank Transfer Form State
  const [bankTransferForm, setBankTransferForm] = useState({
    transferType: 'manual' as 'manual' | 'automated',
    selectedBank: '',
    proofOfPayment: null as File | null
  });

  // Card Payment Form State
  const [cardForm, setCardForm] = useState({
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    cardholderName: '',
    billingAddress: {
      street: '',
      city: '',
      region: '',
      country: 'Ghana'
    }
  });

  const [bankDetails, setBankDetails] = useState<any>(null);

  if (!isOpen) return null;

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatPhoneNumber = (value: string) => {
    // Remove all non-digit characters
    const cleaned = value.replace(/\D/g, '');
    
    // Format as Ghana phone number
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
    if (cleaned.length <= 9) return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 10)}`;
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const match = cleaned.match(/.{1,4}/g);
    return match ? match.join(' ') : cleaned;
  };

  const handleMobileMoneyPayment = async () => {
    setProcessing(true);
    setError('');
    
    try {
      const result = await paymentService.processMobileMoneyPayment(
        paymentRequestId,
        mobileMoneyForm.phoneNumber,
        mobileMoneyForm.provider
      );

      if (result.success) {
        setSuccess(result.message);
        // Start polling for payment status
        pollPaymentStatus(result.reference);
      } else {
        setError(result.error?.message || 'Payment failed');
      }
    } catch (error) {
      setError('An unexpected error occurred');
    } finally {
      setProcessing(false);
    }
  };

  const handleBankTransferPayment = async () => {
    setProcessing(true);
    setError('');
    
    try {
      const result = await paymentService.processBankTransferPayment(
        paymentRequestId,
        bankTransferForm.transferType
      );

      if (result.success) {
        setBankDetails(result.data?.bankDetails);
        setSuccess(result.message);
      } else {
        setError(result.error?.message || 'Bank transfer setup failed');
      }
    } catch (error) {
      setError('An unexpected error occurred');
    } finally {
      setProcessing(false);
    }
  };

  const handleCardPayment = async () => {
    setProcessing(true);
    setError('');
    
    try {
      const result = await paymentService.processCardPayment(
        paymentRequestId,
        {
          ...cardForm,
          expiryMonth: parseInt(cardForm.expiryMonth),
          expiryYear: parseInt(cardForm.expiryYear)
        }
      );

      if (result.success) {
        setSuccess('Card payment is being processed...');
        pollPaymentStatus(result.reference);
      } else {
        setError(result.error?.message || 'Card payment failed');
      }
    } catch (error) {
      setError('An unexpected error occurred');
    } finally {
      setProcessing(false);
    }
  };

  const pollPaymentStatus = async (reference: string) => {
    const maxAttempts = 30; // 5 minutes with 10-second intervals
    let attempts = 0;

    const poll = async () => {
      try {
        const result = await paymentService.verifyPayment(reference);
        
        if (result.success && result.status === 'completed') {
          onPaymentComplete(selectedMethod, result.transactionId);
          onClose();
          return;
        }
        
        if (result.status === 'failed') {
          setError('Payment failed. Please try again.');
          return;
        }

        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 10000); // Poll every 10 seconds
        } else {
          setError('Payment verification timeout. Please check your payment status.');
        }
      } catch (error) {
        setError('Failed to verify payment status');
      }
    };

    setTimeout(poll, 5000); // Start polling after 5 seconds
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type and size
      const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!allowedTypes.includes(file.type)) {
        setError('Please upload a valid image (JPG, PNG) or PDF file');
        return;
      }

      if (file.size > maxSize) {
        setError('File size must be less than 5MB');
        return;
      }

      setBankTransferForm(prev => ({ ...prev, proofOfPayment: file }));
    }
  };

  const paymentMethods = [
    {
      id: 'mobile_money' as const,
      name: 'Mobile Money',
      icon: Smartphone,
      description: 'Pay with MTN, AirtelTigo, or Vodafone Cash',
      fee: 0.01 * amount, // 1% fee
    },
    {
      id: 'bank_transfer' as const,
      name: 'Bank Transfer',
      icon: Building,
      description: 'Transfer directly from your bank account',
      fee: 2.00, // Fixed GHS 2 fee
    },
    {
      id: 'card_payment' as const,
      name: 'Card Payment',
      icon: CreditCard,
      description: 'Pay with Visa, Mastercard, or Verve',
      fee: 0.025 * amount, // 2.5% fee
    },
  ];

  const totalAmount = amount + (paymentMethods.find(m => m.id === selectedMethod)?.fee || 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-green-800">Payment</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* Payment Summary */}
          <div className="bg-green-50 rounded-xl p-4 mb-6">
            <h3 className="font-bold text-green-800 mb-2">Payment Summary</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Service:</span>
                <span className="font-medium">{serviceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Provider:</span>
                <span className="font-medium">{providerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-medium">{formatAmount(amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Processing Fee:</span>
                <span className="font-medium">
                  {formatAmount(paymentMethods.find(m => m.id === selectedMethod)?.fee || 0)}
                </span>
              </div>
              <div className="flex justify-between border-t border-green-200 pt-2 mt-2">
                <span className="font-bold text-green-800">Total:</span>
                <span className="font-bold text-green-800">{formatAmount(totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4 flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4 flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              <p className="text-green-700 text-sm">{success}</p>
            </div>
          )}

          {/* Payment Method Selection */}
          <div className="mb-6">
            <h3 className="font-bold text-gray-800 mb-4">Select Payment Method</h3>
            <div className="space-y-3">
              {paymentMethods.map((method) => {
                const IconComponent = method.icon;
                return (
                  <button
                    key={method.id}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                      selectedMethod === method.id
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        selectedMethod === method.id ? 'bg-green-200' : 'bg-gray-100'
                      }`}>
                        <IconComponent className={`w-5 h-5 ${
                          selectedMethod === method.id ? 'text-green-700' : 'text-gray-600'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-800">{method.name}</h4>
                        <p className="text-sm text-gray-600">{method.description}</p>
                        <p className="text-xs text-green-600 mt-1">
                          Fee: {formatAmount(method.fee)}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Forms */}
          <div className="mb-6">
            {/* Mobile Money Form */}
            {selectedMethod === 'mobile_money' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile Money Provider
                  </label>
                  <select
                    value={mobileMoneyForm.provider}
                    onChange={(e) => setMobileMoneyForm({ ...mobileMoneyForm, provider: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500"
                  >
                    {MOBILE_MONEY_PROVIDERS.map(provider => (
                      <option key={provider.id} value={provider.id}>
                        {provider.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="024 123 4567"
                    value={formatPhoneNumber(mobileMoneyForm.phoneNumber)}
                    onChange={(e) => setMobileMoneyForm({ 
                      ...mobileMoneyForm, 
                      phoneNumber: e.target.value.replace(/\D/g, '') 
                    })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter your {MOBILE_MONEY_PROVIDERS.find(p => p.id === mobileMoneyForm.provider)?.name} number
                  </p>
                </div>
              </div>
            )}

            {/* Bank Transfer Form */}
            {selectedMethod === 'bank_transfer' && (
              <div className="space-y-4">
                {!bankDetails ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Transfer Type
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="radio"
                          value="manual"
                          checked={bankTransferForm.transferType === 'manual'}
                          onChange={(e) => setBankTransferForm({ 
                            ...bankTransferForm, 
                            transferType: e.target.value as 'manual' 
                          })}
                          className="text-green-600"
                        />
                        <span>Manual Transfer (Recommended)</span>
                      </label>
                      <label className="flex items-center space-x-2 opacity-50">
                        <input
                          type="radio"
                          value="automated"
                          disabled
                          className="text-green-600"
                        />
                        <span>Automated Transfer (Coming Soon)</span>
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="bg-blue-50 rounded-xl p-4">
                    <h4 className="font-bold text-blue-800 mb-3">Transfer Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Bank:</span>
                        <span className="font-medium">{bankDetails.bankName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Account Name:</span>
                        <span className="font-medium">{bankDetails.accountName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Account Number:</span>
                        <span className="font-medium">{bankDetails.accountNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Reference:</span>
                        <span className="font-medium text-green-600">{bankDetails.reference}</span>
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Upload Proof of Payment
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600 mb-2">
                          Upload screenshot or receipt of your transfer
                        </p>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={handleFileUpload}
                          className="hidden"
                          id="proof-upload"
                        />
                        <label
                          htmlFor="proof-upload"
                          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors"
                        >
                          Choose File
                        </label>
                        {bankTransferForm.proofOfPayment && (
                          <p className="text-sm text-green-600 mt-2">
                            File uploaded: {bankTransferForm.proofOfPayment.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Card Payment Form */}
            {selectedMethod === 'card_payment' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={cardForm.cardholderName}
                    onChange={(e) => setCardForm({ ...cardForm, cardholderName: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Card Number
                  </label>
                  <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    value={formatCardNumber(cardForm.cardNumber)}
                    onChange={(e) => setCardForm({ 
                      ...cardForm, 
                      cardNumber: e.target.value.replace(/\s/g, '') 
                    })}
                    maxLength={19}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Month
                    </label>
                    <select
                      value={cardForm.expiryMonth}
                      onChange={(e) => setCardForm({ ...cardForm, expiryMonth: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500"
                    >
                      <option value="">MM</option>
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                          {String(i + 1).padStart(2, '0')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Year
                    </label>
                    <select
                      value={cardForm.expiryYear}
                      onChange={(e) => setCardForm({ ...cardForm, expiryYear: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500"
                    >
                      <option value="">YY</option>
                      {Array.from({ length: 10 }, (_, i) => {
                        const year = new Date().getFullYear() + i;
                        return (
                          <option key={year} value={String(year).slice(-2)}>
                            {String(year).slice(-2)}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      CVV
                    </label>
                    <div className="relative">
                      <input
                        type={showCardDetails ? 'text' : 'password'}
                        placeholder="123"
                        value={cardForm.cvv}
                        onChange={(e) => setCardForm({ ...cardForm, cvv: e.target.value })}
                        maxLength={4}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCardDetails(!showCardDetails)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        {showCardDetails ? (
                          <EyeOff className="h-4 w-4 text-gray-400" />
                        ) : (
                          <Eye className="h-4 w-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Payment Button */}
          <button
            onClick={() => {
              if (selectedMethod === 'mobile_money') {
                handleMobileMoneyPayment();
              } else if (selectedMethod === 'bank_transfer') {
                handleBankTransferPayment();
              } else if (selectedMethod === 'card_payment') {
                handleCardPayment();
              }
            }}
            disabled={processing}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-4 rounded-xl font-bold text-lg transition-colors flex items-center justify-center space-x-2"
          >
            {processing ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Processing...</span>
              </>
            ) : (
              <span>Pay {formatAmount(totalAmount)}</span>
            )}
          </button>

          <p className="text-xs text-gray-500 text-center mt-4">
            Your payment is secured with 256-bit SSL encryption
          </p>
        </div>
      </div>
    </div>
  );
};

export default GhanaPaymentModal;