import { supabase } from '../lib/supabase';
import type { 
  CustomerRegistrationData, 
  ProviderRegistrationData, 
  RegistrationResponse,
  UserProfile,
  ProviderProfile 
} from '../lib/supabase';

/**
 * Validates email format
 */
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates password strength
 */
const validatePassword = (password: string): { isValid: boolean; message?: string } => {
  if (password.length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters long' };
  }
  if (!/(?=.*[a-z])/.test(password)) {
    return { isValid: false, message: 'Password must contain at least one lowercase letter' };
  }
  if (!/(?=.*\d)/.test(password)) {
    return { isValid: false, message: 'Password must contain at least one number' };
  }
  return { isValid: true };
};

/**
 * Validates phone number format (basic validation)
 */
const validatePhone = (phone: string): boolean => {
  if (!phone) return true; // Phone is optional
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
};

/**
 * Sanitizes string input by trimming whitespace and removing potentially harmful characters
 */
const sanitizeString = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};

/**
 * Validates customer registration data
 */
const validateCustomerData = (data: CustomerRegistrationData): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Required fields validation
  if (!data.email || !validateEmail(data.email)) {
    errors.push('Valid email address is required');
  }

  if (!data.password) {
    errors.push('Password is required');
  } else {
    const passwordValidation = validatePassword(data.password);
    if (!passwordValidation.isValid) {
      errors.push(passwordValidation.message!);
    }
  }

  if (!data.firstName || data.firstName.trim().length < 2) {
    errors.push('First name must be at least 2 characters long');
  }

  if (!data.lastName || data.lastName.trim().length < 2) {
    errors.push('Last name must be at least 2 characters long');
  }

  // Optional fields validation
  if (data.phone && !validatePhone(data.phone)) {
    errors.push('Invalid phone number format');
  }

  return { isValid: errors.length === 0, errors };
};

/**
 * Validates provider registration data
 */
const validateProviderData = (data: ProviderRegistrationData): { isValid: boolean; errors: string[] } => {
  // First validate as customer
  const customerValidation = validateCustomerData(data);
  const errors = [...customerValidation.errors];

  // Additional provider-specific validation
  if (!data.businessName || data.businessName.trim().length < 2) {
    errors.push('Business name must be at least 2 characters long');
  }

  if (!data.businessType) {
    errors.push('Business type is required');
  }

  const validBusinessTypes = [
    'towing', 'mechanic', 'vulcanizing', 'spare_parts', 'car_wash'
  ];

  if (data.businessType && !validBusinessTypes.includes(data.businessType)) {
    errors.push('Invalid business type selected');
  }

  if (data.businessEmail && !validateEmail(data.businessEmail)) {
    errors.push('Invalid business email format');
  }

  if (data.businessPhone && !validatePhone(data.businessPhone)) {
    errors.push('Invalid business phone number format');
  }

  if (data.yearsExperience && (data.yearsExperience < 0 || data.yearsExperience > 50)) {
    errors.push('Years of experience must be between 0 and 50');
  }

  return { isValid: errors.length === 0, errors };
};

/**
 * Registers a new customer
 */
export const registerCustomer = async (data: CustomerRegistrationData): Promise<RegistrationResponse> => {
  try {
    console.log('Starting customer registration process...');

    // Step 1: Validate input data
    const validation = validateCustomerData(data);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors.join(', ')
      };
    }

    // Step 2: Sanitize input data
    const sanitizedData = {
      ...data,
      email: sanitizeString(data.email.toLowerCase()),
      firstName: sanitizeString(data.firstName),
      lastName: sanitizeString(data.lastName),
      phone: data.phone ? sanitizeString(data.phone) : undefined,
      address: data.address ? sanitizeString(data.address) : undefined,
      city: data.city ? sanitizeString(data.city) : undefined,
      region: data.region ? sanitizeString(data.region) : undefined,
      emergencyContactName: data.emergencyContactName ? sanitizeString(data.emergencyContactName) : undefined,
      emergencyContactPhone: data.emergencyContactPhone ? sanitizeString(data.emergencyContactPhone) : undefined,
    };

    // Step 3: Create user account with Supabase Auth
    console.log('Creating user account...');
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: sanitizedData.email,
      password: data.password,
      options: {
        data: {
          first_name: sanitizedData.firstName,
          last_name: sanitizedData.lastName,
          phone: sanitizedData.phone || '',
          address: sanitizedData.address || '',
          city: sanitizedData.city || '',
          region: sanitizedData.region || '',
          emergency_contact_name: sanitizedData.emergencyContactName || '',
          emergency_contact_phone: sanitizedData.emergencyContactPhone || '',
          is_service_provider: false,
          account_status: 'active'
        }
      }
    });

    if (authError) {
      console.error('Auth error:', authError);
      return {
        success: false,
        error: authError.message
      };
    }

    if (!authData.user) {
      return {
        success: false,
        error: 'Failed to create user account'
      };
    }

    console.log('User account created successfully:', authData.user.id);

    // Step 4: Fetch user profile created by trigger
    console.log('Fetching user profile created by trigger...');
    const { data: profileData, error: profileError } = await supabase
      .from('app_e3a0cf4375_user_profiles')
      .select('*')
      .eq('user_id', authData.user.id)
      .single();

    if (profileError || !profileData) {
      console.error('Profile fetch error:', profileError);
      return {
        success: false,
        error: 'Failed to fetch user profile: ' + (profileError?.message || 'Unknown error')
      };
    }

    console.log('Customer registration completed successfully');

    return {
      success: true,
      user: authData.user,
      userProfile: profileData as UserProfile
    };

  } catch (error) {
    console.error('Unexpected error during customer registration:', error);
    return {
      success: false,
      error: 'An unexpected error occurred during registration. Please try again.'
    };
  }
};

/**
 * Updates an existing user's profile to mark them as a service provider
 * and creates a new provider profile entry.
 */
export const updateUserToProvider = async (userId: string, data: ProviderRegistrationData): Promise<RegistrationResponse> => {
  try {
    console.log('Starting update user to provider process...');

    // Step 1: Validate input data (provider-specific fields)
    const validation = validateProviderData(data); // Re-use existing validation
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors.join(', ')
      };
    }

    // Step 2: Sanitize input data
    const sanitizedData = {
      ...data,
      businessName: sanitizeString(data.businessName),
      businessType: sanitizeString(data.businessType),
      businessDescription: data.businessDescription ? sanitizeString(data.businessDescription) : undefined,
      businessLicense: data.businessLicense ? sanitizeString(data.businessLicense) : undefined,
      businessPhone: data.businessPhone ? sanitizeString(data.businessPhone) : undefined,
      businessEmail: data.businessEmail ? sanitizeString(data.businessEmail.toLowerCase()) : undefined,
      businessAddress: data.businessAddress ? sanitizeString(data.businessAddress) : undefined,
    };

    // Step 3: Update user_profiles table
    console.log('Updating user profile to is_service_provider = true...');
    const { error: userProfileUpdateError } = await supabase
      .from('app_e3a0cf4375_user_profiles')
      .update({ is_service_provider: true })
      .eq('user_id', userId);

    if (userProfileUpdateError) {
      console.error('User profile update error:', userProfileUpdateError);
      return {
        success: false,
        error: 'Failed to update user profile: ' + userProfileUpdateError.message
      };
    }

    // Step 4: Create provider profile in database
    console.log('Creating provider profile...');
    const providerProfileData = {
      user_id: userId,
      business_name: sanitizedData.businessName,
      business_type: sanitizedData.businessType,
      business_description: sanitizedData.businessDescription || null,
      years_experience: data.yearsExperience || 0,
      business_license: data.businessLicenseUrl || null,
      services_offered: data.servicesOffered || [],
      hourly_rate: null, // Can be set later
      callout_fee: 0,
      emergency_rate: 0,
      business_phone: sanitizedData.businessPhone || sanitizedData.phone || null,
      business_email: sanitizedData.businessEmail || sanitizedData.email,
      business_address: sanitizedData.businessAddress || sanitizedData.address || null,
      city: sanitizedData.city || null,
      region: sanitizedData.region || null,
      latitude: 0, // Default coordinates - should be updated later with actual location
      longitude: 0,
      operating_hours: {
        monday: '9:00-17:00',
        tuesday: '9:00-17:00',
        wednesday: '9:00-17:00',
        thursday: '9:00-17:00',
        friday: '9:00-17:00',
        saturday: '9:00-17:00',
        sunday: 'closed'
      },
      emergency_available: data.emergencyAvailable || false,
      rating: 5.0,
      total_reviews: 0,
      total_jobs: 0,
      response_time: '15-30 mins',
      verified: false,
      available: true,
      status: 'pending_verification'
    };

    const { data: providerData, error: providerError } = await supabase
      .from('app_e3a0cf4375_provider_profiles')
      .insert([providerProfileData])
      .select()
      .single();

    if (providerError) {
      console.error('Provider profile creation error:', providerError);
      return {
        success: false,
        error: 'Failed to create provider profile: ' + providerError.message
      };
    }

    console.log('User successfully upgraded to provider');

    return {
      success: true,
      user: null, // User already exists, no new user object from auth
      userProfile: null, // User profile updated, but not fetched here
      providerProfile: providerData as ProviderProfile
    };

  } catch (error) {
    console.error('Unexpected error during user upgrade to provider:', error);
    return {
      success: false,
      error: 'An unexpected error occurred during upgrade. Please try again.'
    };
  }
};

/**
 * Registers a new service provider
 */
export const registerProvider = async (data: ProviderRegistrationData): Promise<RegistrationResponse> => {
  try {
    console.log('Starting provider registration process...');

    // Step 1: Validate input data
    const validation = validateProviderData(data);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors.join(', ')
      };
    }

    // Step 2: Sanitize input data
    const sanitizedData = {
      ...data,
      email: sanitizeString(data.email.toLowerCase()),
      firstName: sanitizeString(data.firstName),
      lastName: sanitizeString(data.lastName),
      phone: data.phone ? sanitizeString(data.phone) : undefined,
      address: data.address ? sanitizeString(data.address) : undefined,
      city: data.city ? sanitizeString(data.city) : undefined,
      region: data.region ? sanitizeString(data.region) : undefined,
      businessName: sanitizeString(data.businessName),
      businessType: sanitizeString(data.businessType),
      businessDescription: data.businessDescription ? sanitizeString(data.businessDescription) : undefined,
      businessLicense: data.businessLicense ? sanitizeString(data.businessLicense) : undefined,
      businessPhone: data.businessPhone ? sanitizeString(data.businessPhone) : undefined,
      businessEmail: data.businessEmail ? sanitizeString(data.businessEmail.toLowerCase()) : undefined,
      businessAddress: data.businessAddress ? sanitizeString(data.businessAddress) : undefined,
    };

    // Step 3: Create user account with Supabase Auth
    console.log('Creating user account...');
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: sanitizedData.email,
      password: data.password,
      options: {
        data: {
          first_name: sanitizedData.firstName,
          last_name: sanitizedData.lastName,
          phone: sanitizedData.phone || '',
          address: sanitizedData.address || '',
          city: sanitizedData.city || '',
          region: sanitizedData.region || '',
          emergency_contact_name: sanitizedData.emergencyContactName || '',
          emergency_contact_phone: sanitizedData.emergencyContactPhone || '',
          is_service_provider: true,
          account_status: 'pending'
        }
      }
    });

    if (authError) {
      console.error('Auth error:', authError);
      // Check for "User already registered" error
      if (authError.message.includes('User already registered') || authError.message.includes('user_already_exists')) {
        return {
          success: false,
          error: 'You already have an account with this email. Please sign in to upgrade your account to a service provider.'
        };
      }
      return {
        success: false,
        error: authError.message
      };
    }

    if (!authData.user) {
      return {
        success: false,
        error: 'Failed to create user account'
      };
    }

    console.log('User account created successfully:', authData.user.id);

    // Step 4: Fetch user profile created by trigger
    console.log('Fetching user profile created by trigger...');
    const { data: profileData, error: profileError } = await supabase
      .from('app_e3a0cf4375_user_profiles')
      .select('*')
      .eq('user_id', authData.user.id)
      .select()
      .single();

    if (profileError || !profileData) {
      console.error('Profile fetch error:', profileError);
      return {
        success: false,
        error: 'Failed to fetch user profile: ' + (profileError?.message || 'Unknown error')
      };
    }

    console.log('User profile created successfully');

    // Step 5: Create provider profile in database
    console.log('Creating provider profile...');
    const providerProfileData = {
      user_id: authData.user.id,
      business_name: sanitizedData.businessName,
      business_type: sanitizedData.businessType,
      business_description: sanitizedData.businessDescription || null,
      years_experience: data.yearsExperience || 0,
      business_license: data.businessLicenseUrl || null,
      services_offered: data.servicesOffered || [],
      hourly_rate: null, // Can be set later
      callout_fee: 0,
      emergency_rate: 0,
      business_phone: sanitizedData.businessPhone || sanitizedData.phone || null,
      business_email: sanitizedData.businessEmail || sanitizedData.email,
      business_address: sanitizedData.businessAddress || sanitizedData.address || null,
      city: sanitizedData.city || null,
      region: sanitizedData.region || null,
      latitude: 0, // Default coordinates - should be updated later with actual location
      longitude: 0,
      operating_hours: {
        monday: '9:00-17:00',
        tuesday: '9:00-17:00',
        wednesday: '9:00-17:00',
        thursday: '9:00-17:00',
        friday: '9:00-17:00',
        saturday: '9:00-17:00',
        sunday: 'closed'
      },
      emergency_available: data.emergencyAvailable || false,
      rating: 5.0,
      total_reviews: 0,
      total_jobs: 0,
      response_time: '15-30 mins',
      verified: false,
      available: true,
      status: 'pending_verification'
    };

    const { data: providerData, error: providerError } = await supabase
      .from('app_e3a0cf4375_provider_profiles')
      .insert([providerProfileData])
      .select()
      .single();

    if (providerError) {
      console.error('Provider profile creation error:', providerError);
      return {
        success: false,
        error: 'Failed to create provider profile: ' + providerError.message
      };
    }

    console.log('Provider registration completed successfully');

    return {
      success: true,
      user: authData.user,
      userProfile: profileData as UserProfile,
      providerProfile: providerData as ProviderProfile
    };

  } catch (error) {
    console.error('Unexpected error during provider registration:', error);
    return {
      success: false,
      error: 'An unexpected error occurred during registration. Please try again.'
    };
  }
};

/**
 * Signs in an existing user
 */
export const signInUser = async (email: string, password: string): Promise<RegistrationResponse> => {
  try {
    console.log('Starting sign in process...');

    // Validate input
    if (!email || !validateEmail(email)) {
      return {
        success: false,
        error: 'Valid email address is required'
      };
    }

    if (!password) {
      return {
        success: false,
        error: 'Password is required'
      };
    }

    // Sanitize email
    const sanitizedEmail = sanitizeString(email.toLowerCase());

    // Sign in with Supabase
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: sanitizedEmail,
      password: password,
    });

    if (authError) {
      console.error('Sign in error:', authError);
      return {
        success: false,
        error: authError.message
      };
    }

    if (!authData.user) {
      return {
        success: false,
        error: 'Sign in failed'
      };
    }

    console.log('Sign in successful');

    return {
      success: true,
      user: authData.user
    };

  } catch (error) {
    console.error('Unexpected error during sign in:', error);
    return {
      success: false,
      error: 'An unexpected error occurred during sign in. Please try again.'
    };
  }
};

/**
 * Signs out the current user
 */
export const signOutUser = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    console.log('Signing out user...');
    
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      console.error('Sign out error:', error);
      return {
        success: false,
        error: error.message
      };
    }

    console.log('Sign out successful');
    return { success: true };

  } catch (error) {
    console.error('Unexpected error during sign out:', error);
    return {
      success: false,
      error: 'An unexpected error occurred during sign out'
    };
  }
};