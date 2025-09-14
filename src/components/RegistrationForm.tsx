import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, User, Building, Upload, X, FileText, Image } from 'lucide-react';
import { registerCustomer, registerProvider } from '../services/authService';
import type { CustomerRegistrationData, ProviderRegistrationData } from '../lib/supabase';

interface RegistrationFormProps {
  onBack: () => void;
}

export default function RegistrationForm({ onBack }: RegistrationFormProps) {
  const [userType, setUserType] = useState<'customer' | 'provider'>('customer');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{
    businessLicense?: { file: File; url?: string };
    businessImages: { file: File; url?: string }[];
  }>({
    businessImages: []
  });

  // Add new form fields for enhanced registration
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
    region: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    // Provider-specific fields
    businessName: '',
    businessType: '',
    businessDescription: '',
    yearsExperience: undefined as number | undefined,
    businessLicense: '',
    servicesOffered: [] as string[],
    businessPhone: '',
    businessEmail: '',
    businessAddress: '',
    emergencyAvailable: false,
  });

  const handleFileUpload = async (file: File, type: 'license' | 'image'): Promise<string | null> => {
    try {
      const { supabase } = await import('../lib/supabase');
      
      // Create a unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `provider-documents/${fileName}`;

      // Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from('provider-files')
        .upload(filePath, file);

      if (error) {
        console.error('File upload error:', error);
        return null;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('provider-files')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('File upload error:', error);
      return null;
    }
  };

  const handleLicenseUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type (PDF, DOC, DOCX, JPG, PNG)
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a valid business license file (PDF, DOC, DOCX, JPG, PNG)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    setUploadingFiles(true);
    const url = await handleFileUpload(file, 'license');
    
    if (url) {
      setUploadedFiles(prev => ({
        ...prev,
        businessLicense: { file, url }
      }));
      setFormData(prev => ({ ...prev, businessLicense: url }));
    } else {
      setError('Failed to upload business license. Please try again.');
    }
    setUploadingFiles(false);
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    // Validate file types (only images)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const invalidFiles = files.filter(file => !allowedTypes.includes(file.type));
    if (invalidFiles.length > 0) {
      setError('Please upload only image files (JPG, PNG, WEBP)');
      return;
    }

    // Validate file sizes (max 3MB each)
    const oversizedFiles = files.filter(file => file.size > 3 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      setError('Each image must be less than 3MB');
      return;
    }

    // Limit to 5 images total
    if (uploadedFiles.businessImages.length + files.length > 5) {
      setError('You can upload a maximum of 5 business images');
      return;
    }

    setUploadingFiles(true);
    const uploadPromises = files.map(file => handleFileUpload(file, 'image'));
    const urls = await Promise.all(uploadPromises);
    
    const successfulUploads = files.map((file, index) => ({
      file,
      url: urls[index]
    })).filter(item => item.url !== null);

    if (successfulUploads.length > 0) {
      setUploadedFiles(prev => ({
        ...prev,
        businessImages: [...prev.businessImages, ...successfulUploads]
      }));
    }

    if (successfulUploads.length < files.length) {
      setError('Some images failed to upload. Please try again.');
    }
    setUploadingFiles(false);
  };

  const removeLicense = () => {
    setUploadedFiles(prev => ({
      ...prev,
      businessLicense: undefined
    }));
    setFormData(prev => ({ ...prev, businessLicense: '' }));
  };

  const removeImage = (index: number) => {
    setUploadedFiles(prev => ({
      ...prev,
      businessImages: prev.businessImages.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic form validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError('First name and last name are required');
      return;
    }

    if (userType === 'provider' && (!formData.businessName.trim() || !formData.businessType)) {
      setError('Business name and type are required for service providers');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let result;

      if (userType === 'customer') {
        // Prepare customer registration data
        const customerData: CustomerRegistrationData = {
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone || undefined,
          address: formData.address || undefined,
          city: formData.city || undefined,
          region: formData.region || undefined,
          emergencyContactName: formData.emergencyContactName || undefined,
          emergencyContactPhone: formData.emergencyContactPhone || undefined,
        };

        console.log('Registering customer with data:', { ...customerData, password: '[HIDDEN]' });
        result = await registerCustomer(customerData);
      } else {
        // Prepare provider registration data
        const providerData: ProviderRegistrationData = {
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone || undefined,
          address: formData.address || undefined,
          city: formData.city || undefined,
          region: formData.region || undefined,
          emergencyContactName: formData.emergencyContactName || undefined,
          emergencyContactPhone: formData.emergencyContactPhone || undefined,
          businessName: formData.businessName,
          businessType: formData.businessType,
          businessDescription: formData.businessDescription || undefined,
          yearsExperience: formData.yearsExperience || undefined,
          businessLicense: formData.businessLicense || undefined,
          servicesOffered: formData.servicesOffered || [],
          businessPhone: formData.businessPhone || undefined,
          businessEmail: formData.businessEmail || undefined,
          businessAddress: formData.businessAddress || undefined,
          emergencyAvailable: formData.emergencyAvailable || false,
        };

        console.log('Registering provider with data:', { ...providerData, password: '[HIDDEN]' });
        result = await registerProvider(providerData);
      }

      if (!result.success) {
        if (result.error && result.error.includes('User already registered. Please sign in to upgrade your account.')) {
          setError('You already have an account with this email. Please sign in to upgrade your account to a service provider.');
        } else {
          setError(result.error || 'Registration failed');
        }
        return;
      }

      // Registration successful
      console.log('Registration successful:', result);
      
      // Show success message
      alert(`Registration successful! Welcome to ROREM, ${formData.firstName}!`);
      
      // The user will be automatically signed in and redirected by the auth state change
      
    } catch (error) {
      console.error('Registration error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8">
        <div className="flex items-center mb-6">
          <button
            onClick={onBack}
            className="mr-4 p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold text-gray-900">Create Account</h2>
        </div>

        {/* User Type Selection */}
        <div className="mb-6">
          <div className="flex rounded-lg border border-gray-200 p-1">
            <button
              type="button"
              onClick={() => setUserType('customer')}
              className={`flex-1 flex items-center justify-center py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                userType === 'customer'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              <User size={16} className="mr-2" />
              Customer
            </button>
            <button
              type="button"
              onClick={() => setUserType('provider')}
              className={`flex-1 flex items-center justify-center py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                userType === 'provider'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              <Building size={16} className="mr-2" />
              Service Provider
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                First Name *
              </label>
              <input
                type="text"
                id="firstName"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                id="lastName"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Password Fields */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? (
                  <EyeOff size={20} className="text-gray-400" />
                ) : (
                  <Eye size={20} className="text-gray-400" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password *
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showConfirmPassword ? (
                  <EyeOff size={20} className="text-gray-400" />
                ) : (
                  <Eye size={20} className="text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {/* Provider-specific fields */}
          {userType === 'provider' && (
            <>
              <div>
                <label htmlFor="businessName" className="block text-sm font-medium text-gray-700 mb-1">
                  Business Name *
                </label>
                <input
                  type="text"
                  id="businessName"
                  required
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label htmlFor="businessType" className="block text-sm font-medium text-gray-700 mb-1">
                  Business Type *
                </label>
                <select
                  id="businessType"
                  required
                  value={formData.businessType}
                  onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select business type</option>
                  <option value="towing">Towing Service</option>
                  <option value="mechanic">Mechanic</option>
                  <option value="vulcanizing">Vulcanizing</option>
                  <option value="spare_parts">Spare Parts</option>
                  <option value="car_wash">Car Wash</option>
                </select>
              </div>

              <div>
                <label htmlFor="businessDescription" className="block text-sm font-medium text-gray-700 mb-1">
                  Business Description
                </label>
                <textarea
                  id="businessDescription"
                  rows={3}
                  value={formData.businessDescription}
                  onChange={(e) => setFormData({ ...formData, businessDescription: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Brief description of your services..."
                />
              </div>
            </>
          )}

          {/* File Upload Section for Providers */}
          {userType === 'provider' && (
            <>
              <div className="border-t border-gray-200 pt-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Business Documentation</h3>
                
                {/* Business License Upload */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business License *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                    {!uploadedFiles.businessLicense ? (
                      <div className="text-center">
                        <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600 mb-2">
                          Upload your business license or registration document
                        </p>
                        <p className="text-xs text-gray-500 mb-3">
                          Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 5MB)
                        </p>
                        <label className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer transition-colors">
                          <Upload className="w-4 h-4 mr-2" />
                          Choose File
                          <input
                            type="file"
                            className="hidden"
                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                            onChange={handleLicenseUpload}
                            disabled={uploadingFiles}
                          />
                        </label>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between bg-green-50 p-3 rounded-md">
                        <div className="flex items-center">
                          <FileText className="w-5 h-5 text-green-600 mr-2" />
                          <span className="text-sm font-medium text-green-800">
                            {uploadedFiles.businessLicense.file.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={removeLicense}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Business Images Upload */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Images (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                    <div className="text-center mb-4">
                      <Image className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 mb-2">
                        Upload photos of your business, equipment, or workspace
                      </p>
                      <p className="text-xs text-gray-500 mb-3">
                        Supported formats: JPG, PNG, WEBP (Max 3MB each, up to 5 images)
                      </p>
                      <label className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 cursor-pointer transition-colors">
                        <Upload className="w-4 h-4 mr-2" />
                        Add Images
                        <input
                          type="file"
                          className="hidden"
                          accept=".jpg,.jpeg,.png,.webp"
                          multiple
                          onChange={handleImageUpload}
                          disabled={uploadingFiles}
                        />
                      </label>
                    </div>

                    {/* Display uploaded images */}
                    {uploadedFiles.businessImages.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 mt-4">
                        {uploadedFiles.businessImages.map((item, index) => (
                          <div key={index} className="relative bg-gray-50 p-2 rounded-md">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center flex-1 min-w-0">
                                <Image className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                                <span className="text-xs text-gray-700 truncate">
                                  {item.file.name}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="text-red-600 hover:text-red-800 ml-2"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {uploadingFiles && (
                  <div className="flex items-center justify-center py-4">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                    <span className="text-blue-600">Uploading files...</span>
                  </div>
                )}
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}