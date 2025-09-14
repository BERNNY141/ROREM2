import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('Supabase URL from .env:', supabaseUrl); // Add this line
console.log('Supabase Anon Key from .env:', supabaseAnonKey); // Add this line

// ... (rest of your code)


// Check for missing or placeholder values
if (!supabaseUrl || !supabaseAnonKey || 
    supabaseUrl.includes('your_supabase_project_url') || 
    supabaseAnonKey.includes('your_supabase_anon_key') ||
    supabaseUrl === 'your_supabase_project_url' ||
    supabaseAnonKey === 'your_supabase_anon_key') {
  throw new Error(
    'Missing or invalid Supabase environment variables. Please check your .env file and ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set to your actual Supabase project credentials, not placeholder values from .env.example.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface UserProfile {
  id: string;
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  profile_image_url?: string;
  address?: string;
  city?: string;
  region?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  is_service_provider: boolean;
  account_status: string;
  created_at: string;
  updated_at: string;
}

export interface ProviderProfile {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string;
  business_description?: string;
  years_experience?: number;
  business_license?: string;
  services_offered?: string[];
  service_areas?: string[];
  hourly_rate?: number;
  callout_fee?: number;
  emergency_rate?: number;
  business_phone?: string;
  business_email?: string;
  business_address?: string;
  city?: string;
  region?: string;
  latitude?: number;
  longitude?: number;
  operating_hours?: Record<string, any>;
  emergency_available: boolean;
  rating: number;
  total_reviews: number;
  total_jobs: number;
  response_time: string;
  verified: boolean;
  available: boolean;
  status: string;
  created_at: string;
  updated_at: string;
}

// Registration form types
export interface CustomerRegistrationData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  city?: string;
  region?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

export interface ProviderRegistrationData extends CustomerRegistrationData {
  businessName: string;
  businessType: string;
  businessDescription?: string;
  yearsExperience?: number;
  businessLicense?: string;
  servicesOffered?: string[];
  businessPhone?: string;
  businessEmail?: string;
  businessAddress?: string;
  emergencyAvailable?: boolean;
}

// Registration response type
export interface RegistrationResponse {
  success: boolean;
  user?: any;
  userProfile?: UserProfile;
  providerProfile?: ProviderProfile;
  error?: string;
}

export interface Profile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  address?: string;
  city?: string;
  region?: string;
  is_service_provider: boolean;
  created_at: string;
  updated_at: string;
}