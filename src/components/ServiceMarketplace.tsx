import React, { useState, useEffect } from 'react';
import { supabase, ServiceProvider, ServiceCategory } from '../lib/supabase';
import { useGeolocation } from '../hooks/useGeolocation';
import MapView from './MapView';
import ServiceProviderCard from './ServiceProviderCard';
import ServiceSelection from './ServiceSelection';
import LocationInput from './LocationInput';
import { MapPin, List, Filter, Search, Navigation } from 'lucide-react';
import { ServiceRequest } from '../App';

interface ServiceMarketplaceProps {
  onServiceRequest?: (
    serviceCategory: ServiceCategory,
    provider: ServiceProvider,
    userLocation: { latitude: number; longitude: number },
    address: string,
    estimatedPrice: number
  ) => void;
}

const ServiceMarketplace: React.FC<ServiceMarketplaceProps> = ({ onServiceRequest }) => {
  const [serviceProviders, setServiceProviders] = useState<ServiceProvider[]>([]);
  const [serviceCategories, setServiceCategories] = useState<ServiceCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedProvider, setSelectedProvider] = useState<ServiceProvider | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('list');
  const [loading, setLoading] = useState(true);
  const [searchRadius, setSearchRadius] = useState(10); // km
  const [currentStep, setCurrentStep] = useState<'selectService' | 'confirmLocation' | 'selectProvider' | 'confirmBooking'>('selectService');
  const [confirmedLocation, setConfirmedLocation] = useState<{ latitude: number; longitude: number; address: string } | null>(null);
  
  const { latitude, longitude, error: locationError, getCurrentPosition } = useGeolocation();

  // Fetch service categories
  useEffect(() => {
    const fetchCategories = async () => {
      // Create mock categories based on service types in assistance table
      const mockCategories = [
        { id: 'towing', name: 'Towing', base_price: 50, price_per_km: 2.5 },
        { id: 'mechanic', name: 'Mechanic', base_price: 75, price_per_km: 1.5 },
        { id: 'vulcanizing', name: 'Vulcanizing', base_price: 30, price_per_km: 1.0 },
        { id: 'spare_parts', name: 'Spare Parts', base_price: 25, price_per_km: 0.5 },
        { id: 'car_wash', name: 'Car Wash', base_price: 20, price_per_km: 0.5 }
      ];
      setServiceCategories(mockCategories);
    };

    fetchCategories();
  }, []);

  // Fetch nearby service providers
  useEffect(() => {
    if (!latitude || !longitude) return;

    const fetchProviders = async () => {
      setLoading(true);
      
      try {
        // Query the provider profiles table which has the actual service provider data
        let query = supabase
          .from('app_e3a0cf4375_provider_profiles')
          .select('*');

        // Filter by business type if selected
        if (selectedCategory) {
          query = query.ilike('business_type', `%${selectedCategory}%`);
        }

        const { data, error } = await query;

        if (error) {
          console.error('Error fetching providers:', error);
          return;
        }

        // Calculate distances and filter by radius
        // Use the actual latitude and longitude from the provider profiles
        const providersWithDistance = (data || [])
          .map((provider, index) => {
            // Use actual coordinates from the provider profile
            const providerLat = parseFloat(provider.latitude) || latitude;
            const providerLng = parseFloat(provider.longitude) || longitude;
            const distance = calculateDistance(latitude, longitude, providerLat, providerLng);
            return { 
              ...provider, 
              distance,
              location: { coordinates: [providerLng, providerLat] }
            };
          })
          .filter(provider => provider.distance <= searchRadius)
          .sort((a, b) => a.distance - b.distance);

        setServiceProviders(providersWithDistance);
      } catch (error) {
        console.error('Error fetching providers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, [latitude, longitude, selectedCategory, searchRadius]);

  // Calculate distance between two points using Haversine formula
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const calculateEstimatedPrice = (provider: ServiceProvider, category: ServiceCategory): number => {
    const distance = (provider as any).distance || 0;
    return category.base_price + (category.price_per_km * distance);
  };

  const handleProviderSelect = (provider: ServiceProvider) => {
    setSelectedProvider(provider);
  };

  const handleGetDirections = (provider: ServiceProvider) => {
    const [lng, lat] = provider.location.coordinates;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, '_blank');
  };

  const handleServiceCategorySelect = (categoryName: string) => {
    const category = serviceCategories.find(cat => cat.name === categoryName);
    setSelectedCategory(category?.id || '');
    setSelectedProvider(null);
    setCurrentStep('confirmLocation');
  };

  const handleLocationConfirm = (location: { latitude: number; longitude: number; address: string }) => {
    setConfirmedLocation(location);
    setCurrentStep('selectProvider');
  };

  const handleProviderBooking = (provider: ServiceProvider) => {
    if (!confirmedLocation || !selectedCategory || !onServiceRequest) return;
    
    const selectedCategoryData = serviceCategories.find(cat => cat.id === selectedCategory);
    if (!selectedCategoryData) return;
    
    const distance = (provider as any).distance || 0;
    const estimatedPrice = calculateEstimatedPrice(provider, selectedCategoryData);
    
    onServiceRequest(
      selectedCategoryData,
      provider,
      confirmedLocation,
      confirmedLocation.address,
      estimatedPrice
    );
  };

  const handleBackToServiceSelection = () => {
    setCurrentStep('selectService');
    setSelectedCategory('');
    setConfirmedLocation(null);
    setSelectedProvider(null);
  };

  const handleBackToLocationConfirm = () => {
    setCurrentStep('confirmLocation');
    setSelectedProvider(null);
  };

  if (locationError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
          <MapPin className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-red-800 mb-2">Location Access Required</h3>
          <p className="text-red-600 mb-4">{locationError}</p>
          <button
            onClick={getCurrentPosition}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
          >
            Enable Location Access
          </button>
        </div>
      </div>
    );
  }

  if (!latitude || !longitude) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 text-center">
          <Navigation className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-pulse" />
          <h3 className="text-lg font-bold text-blue-800 mb-2">Getting Your Location</h3>
          <p className="text-blue-600">Please wait while we locate you...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-green-800 mb-4">
          {currentStep === 'selectService' && 'Choose Your Service'}
          {currentStep === 'confirmLocation' && 'Confirm Your Location'}
          {currentStep === 'selectProvider' && 'Select Service Provider'}
          {currentStep === 'confirmBooking' && 'Confirm Booking'}
        </h1>
        <p className="text-gray-600 text-lg">
          {currentStep === 'selectService' && 'What type of assistance do you need?'}
          {currentStep === 'confirmLocation' && 'Help us find you quickly for faster service'}
          {currentStep === 'selectProvider' && 'Choose from available service providers near you'}
          {currentStep === 'confirmBooking' && 'Review and confirm your service request'}
        </p>
        
        {/* Progress Steps */}
        <div className="flex items-center space-x-4 mt-6">
          <div className={`flex items-center space-x-2 ${currentStep === 'selectService' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'selectService' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>1</div>
            <span className="font-medium">Service</span>
          </div>
          <div className="w-8 h-0.5 bg-gray-300"></div>
          <div className={`flex items-center space-x-2 ${currentStep === 'confirmLocation' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'confirmLocation' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>2</div>
            <span className="font-medium">Location</span>
          </div>
          <div className="w-8 h-0.5 bg-gray-300"></div>
          <div className={`flex items-center space-x-2 ${currentStep === 'selectProvider' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'selectProvider' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>3</div>
            <span className="font-medium">Provider</span>
          </div>
        </div>
      </div>

      {/* Step 1: Service Category Selection */}
      {currentStep === 'selectService' && (
        <ServiceSelection
          categories={serviceCategories}
          onServiceSelect={setSelectedCategory}
          selectedService={selectedCategory}
          showPricing={false}
          loading={loading}
        />
      )}

      {/* Step 2: Location Confirmation */}
      {currentStep === 'confirmLocation' && (
        <div className="max-w-2xl mx-auto">
          <LocationInput
            onLocationConfirm={handleLocationConfirm}
            initialLocation={latitude && longitude ? { latitude, longitude } : undefined}
          />
          <div className="mt-6 text-center">
            <button
              onClick={handleBackToServiceSelection}
              className="text-green-600 hover:text-green-700 font-medium"
            >
              ← Back to Service Selection
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Provider Selection */}
      {currentStep === 'selectProvider' && confirmedLocation && (
        <>
          <div className="mb-6 text-center">
            <p className="text-gray-600 mb-4">Service: <span className="font-bold text-green-700">{serviceCategories.find(cat => cat.id === selectedCategory)?.name}</span></p>
            <p className="text-gray-600 mb-6">Location: <span className="font-bold text-green-700">{confirmedLocation.address}</span></p>
            <button
              onClick={handleBackToLocationConfirm}
              className="text-green-600 hover:text-green-700 font-medium"
            >
              ← Change Location
            </button>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <select
            value={searchRadius}
            onChange={(e) => setSearchRadius(Number(e.target.value))}
            className="px-4 py-2 border-2 border-green-200 rounded-xl focus:outline-none focus:border-green-500"
          >
            <option value={5}>Within 5km</option>
            <option value={10}>Within 10km</option>
            <option value={20}>Within 20km</option>
            <option value={50}>Within 50km</option>
          </select>
        </div>

        <div className="flex items-center space-x-2 ml-auto">
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'list' 
                ? 'bg-green-600 text-white' 
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            <List className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'map' 
                ? 'bg-green-600 text-white' 
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            <MapPin className="w-5 h-5" />
          </button>
        </div>
          </div>

          {loading ? (
        <div className="text-center py-12">
          <Search className="w-12 h-12 text-green-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Searching for service providers...</p>
        </div>
          ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Map View */}
          {viewMode === 'map' && (
            <div className="lg:col-span-2">
              <MapView
                userLocation={confirmedLocation}
                serviceProviders={serviceProviders}
                selectedProvider={selectedProvider}
                onProviderSelect={handleProviderSelect}
                className="h-96 mb-6"
              />
            </div>
          )}

          {/* Provider List */}
          <div className={viewMode === 'map' ? 'lg:col-span-2' : 'lg:col-span-2'}>
            {serviceProviders.length === 0 ? (
              <div className="text-center py-12">
                <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-600 mb-2">No Providers Found</h3>
                <p className="text-gray-500">
                  Try expanding your search radius or selecting a different service category.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-green-800 mb-4">
                  {serviceProviders.length} provider{serviceProviders.length !== 1 ? 's' : ''} found
                </h3>
                <div className="grid gap-4">
                  {serviceProviders.map((provider) => {
                    const selectedCategoryData = serviceCategories.find(cat => cat.id === selectedCategory);
                    const estimatedPrice = selectedCategoryData 
                      ? calculateEstimatedPrice(provider, selectedCategoryData)
                      : undefined;

                    return (
                      <ServiceProviderCard
                        key={provider.id}
                        provider={provider}
                        distance={(provider as any).distance}
                        estimatedPrice={estimatedPrice}
                        onSelect={() => handleProviderSelect(provider)}
                        onGetDirections={() => handleGetDirections(provider)}
                        onBook={() => handleProviderBooking(provider)}
                        isSelected={selectedProvider?.id === provider.id}
                        showBookButton={true}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
          )}
        </>
      )}
    </div>
  );
};

export default ServiceMarketplace;