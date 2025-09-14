import { VALIDATION_RULES, PAYMENT_ERROR_CODES } from '../config/paymentConfig';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class PaymentValidator {
  // Validate Ghana phone number
  static validateGhanaPhoneNumber(phoneNumber: string): ValidationResult {
    const errors: string[] = [];
    
    if (!phoneNumber) {
      errors.push('Phone number is required');
      return { isValid: false, errors };
    }

    // Remove spaces and special characters except +
    const cleaned = phoneNumber.replace(/[\s\-\(\)]/g, '');
    
    // Check format
    if (!VALIDATION_RULES.PHONE_NUMBER.GHANA_REGEX.test(cleaned)) {
      errors.push('Invalid Ghana phone number format. Use format: 024 123 4567 or +233 24 123 4567');
    }

    // Check length
    if (cleaned.length < VALIDATION_RULES.PHONE_NUMBER.MIN_LENGTH || 
        cleaned.length > VALIDATION_RULES.PHONE_NUMBER.MAX_LENGTH) {
      errors.push(`Phone number must be between ${VALIDATION_RULES.PHONE_NUMBER.MIN_LENGTH} and ${VALIDATION_RULES.PHONE_NUMBER.MAX_LENGTH} digits`);
    }

    return { isValid: errors.length === 0, errors };
  }

  // Validate card number using Luhn algorithm
  static validateCardNumber(cardNumber: string): ValidationResult {
    const errors: string[] = [];
    
    if (!cardNumber) {
      errors.push('Card number is required');
      return { isValid: false, errors };
    }

    // Remove spaces
    const cleaned = cardNumber.replace(/\s/g, '');
    
    // Check if all digits
    if (!/^\d+$/.test(cleaned)) {
      errors.push('Card number must contain only digits');
    }

    // Check length
    if (cleaned.length < VALIDATION_RULES.CARD_NUMBER.MIN_LENGTH || 
        cleaned.length > VALIDATION_RULES.CARD_NUMBER.MAX_LENGTH) {
      errors.push(`Card number must be between ${VALIDATION_RULES.CARD_NUMBER.MIN_LENGTH} and ${VALIDATION_RULES.CARD_NUMBER.MAX_LENGTH} digits`);
    }

    // Luhn algorithm check
    if (VALIDATION_RULES.CARD_NUMBER.LUHN_CHECK && !this.luhnCheck(cleaned)) {
      errors.push('Invalid card number');
    }

    return { isValid: errors.length === 0, errors };
  }

  // Validate CVV
  static validateCVV(cvv: string, cardType?: string): ValidationResult {
    const errors: string[] = [];
    
    if (!cvv) {
      errors.push('CVV is required');
      return { isValid: false, errors };
    }

    // Check if all digits
    if (!/^\d+$/.test(cvv)) {
      errors.push('CVV must contain only digits');
    }

    // Check length based on card type
    const expectedLength = cardType === 'amex' ? 4 : 3;
    if (cvv.length !== expectedLength) {
      errors.push(`CVV must be ${expectedLength} digits`);
    }

    return { isValid: errors.length === 0, errors };
  }

  // Validate expiry date
  static validateExpiryDate(month: string, year: string): ValidationResult {
    const errors: string[] = [];
    
    if (!month || !year) {
      errors.push('Expiry month and year are required');
      return { isValid: false, errors };
    }

    const monthNum = parseInt(month, 10);
    const yearNum = parseInt(year, 10);
    
    // Validate month
    if (monthNum < 1 || monthNum > 12) {
      errors.push('Invalid expiry month');
    }

    // Validate year (assuming 2-digit year)
    const currentYear = new Date().getFullYear() % 100;
    const currentMonth = new Date().getMonth() + 1;
    
    if (yearNum < currentYear || (yearNum === currentYear && monthNum < currentMonth)) {
      errors.push('Card has expired');
    }

    return { isValid: errors.length === 0, errors };
  }

  // Validate payment amount
  static validateAmount(amount: number): ValidationResult {
    const errors: string[] = [];
    
    if (!amount || amount <= 0) {
      errors.push('Amount must be greater than zero');
      return { isValid: false, errors };
    }

    if (amount < VALIDATION_RULES.AMOUNT.MIN) {
      errors.push(`Minimum amount is GHS ${VALIDATION_RULES.AMOUNT.MIN.toFixed(2)}`);
    }

    if (amount > VALIDATION_RULES.AMOUNT.MAX) {
      errors.push(`Maximum amount is GHS ${VALIDATION_RULES.AMOUNT.MAX.toFixed(2)}`);
    }

    // Check decimal places
    const decimalPlaces = (amount.toString().split('.')[1] || '').length;
    if (decimalPlaces > VALIDATION_RULES.AMOUNT.DECIMAL_PLACES) {
      errors.push(`Amount cannot have more than ${VALIDATION_RULES.AMOUNT.DECIMAL_PLACES} decimal places`);
    }

    return { isValid: errors.length === 0, errors };
  }

  // Validate mobile money provider
  static validateMobileMoneyProvider(provider: string): ValidationResult {
    const errors: string[] = [];
    const validProviders = ['mtn', 'airtel', 'vodafone', 'tigo'];
    
    if (!provider) {
      errors.push('Mobile money provider is required');
      return { isValid: false, errors };
    }

    if (!validProviders.includes(provider.toLowerCase())) {
      errors.push('Invalid mobile money provider');
    }

    return { isValid: errors.length === 0, errors };
  }

  // Validate bank details
  static validateBankDetails(bankCode: string, accountNumber: string): ValidationResult {
    const errors: string[] = [];
    
    if (!bankCode) {
      errors.push('Bank code is required');
    }

    if (!accountNumber) {
      errors.push('Account number is required');
    } else {
      // Basic account number validation (adjust based on Ghana banking standards)
      if (!/^\d{10,13}$/.test(accountNumber)) {
        errors.push('Invalid account number format');
      }
    }

    return { isValid: errors.length === 0, errors };
  }

  // Luhn algorithm implementation
  private static luhnCheck(cardNumber: string): boolean {
    let sum = 0;
    let isEven = false;
    
    // Loop through values starting from the rightmost side
    for (let i = cardNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cardNumber.charAt(i), 10);
      
      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }
      
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  }

  // Detect card type from card number
  static detectCardType(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\s/g, '');
    
    // Visa
    if (/^4/.test(cleaned)) {
      return 'visa';
    }
    
    // Mastercard
    if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) {
      return 'mastercard';
    }
    
    // Verve (Nigerian card, but might be used in Ghana)
    if (/^506[01]/.test(cleaned) || /^650[0-9]/.test(cleaned)) {
      return 'verve';
    }
    
    // American Express
    if (/^3[47]/.test(cleaned)) {
      return 'amex';
    }
    
    return 'unknown';
  }

  // Format phone number for display
  static formatPhoneNumber(phoneNumber: string): string {
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    if (cleaned.startsWith('233')) {
      const local = cleaned.substring(3);
      return `+233 ${local.substring(0, 2)} ${local.substring(2, 5)} ${local.substring(5)}`;
    } else if (cleaned.startsWith('0')) {
      const local = cleaned.substring(1);
      return `0${local.substring(0, 2)} ${local.substring(2, 5)} ${local.substring(5)}`;
    }
    
    return phoneNumber;
  }

  // Format card number for display
  static formatCardNumber(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\s/g, '');
    const match = cleaned.match(/.{1,4}/g);
    return match ? match.join(' ') : cleaned;
  }

  // Mask card number for security
  static maskCardNumber(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\s/g, '');
    if (cleaned.length < 4) return cleaned;
    
    const last4 = cleaned.slice(-4);
    const masked = '*'.repeat(cleaned.length - 4);
    return this.formatCardNumber(masked + last4);
  }

  // Validate complete mobile money payment data
  static validateMobileMoneyPayment(data: {
    phoneNumber: string;
    provider: string;
    amount: number;
  }): ValidationResult {
    const errors: string[] = [];
    
    const phoneValidation = this.validateGhanaPhoneNumber(data.phoneNumber);
    const providerValidation = this.validateMobileMoneyProvider(data.provider);
    const amountValidation = this.validateAmount(data.amount);
    
    errors.push(...phoneValidation.errors);
    errors.push(...providerValidation.errors);
    errors.push(...amountValidation.errors);
    
    return { isValid: errors.length === 0, errors };
  }

  // Validate complete card payment data
  static validateCardPayment(data: {
    cardNumber: string;
    cvv: string;
    expiryMonth: string;
    expiryYear: string;
    cardholderName: string;
    amount: number;
  }): ValidationResult {
    const errors: string[] = [];
    
    const cardValidation = this.validateCardNumber(data.cardNumber);
    const cvvValidation = this.validateCVV(data.cvv);
    const expiryValidation = this.validateExpiryDate(data.expiryMonth, data.expiryYear);
    const amountValidation = this.validateAmount(data.amount);
    
    errors.push(...cardValidation.errors);
    errors.push(...cvvValidation.errors);
    errors.push(...expiryValidation.errors);
    errors.push(...amountValidation.errors);
    
    if (!data.cardholderName || data.cardholderName.trim().length < 2) {
      errors.push('Cardholder name is required');
    }
    
    return { isValid: errors.length === 0, errors };
  }
}