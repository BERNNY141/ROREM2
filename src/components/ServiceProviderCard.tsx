import React from 'react';
import { ServiceProvider } from '../lib/supabase';
import { MapPin, Star, Clock, Phone, Navigation } from 'lucide-react';

interface ServiceProviderCardProps {
  provider: ServiceProvider;
  distance?: number;
  estimatedPrice?: number;
  onSelect: () => void;
  onGetDirections: () => void;
  onBook?: () => void;
  isSelected?: boolean;
  showBookButton?: boolean;
}

const ServiceProviderCard: React.FC<ServiceProviderCardProps> = ({
  provider,
  distance,
  estimatedPrice,
  onSelect,
  onGetDirections,
  onBook,
  isSelected = false,
  showBookButton = false,
}) => {
  const formatDistance = (km: number) => {
    if (km < 1) {
      return `${Math.round(km * 1000)}m`;
    }
    return `${km.toFixed(1)}km`;
  };

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`;
  };

  return (
    <div
      className={`bg-white rounded-2xl p-6 shadow-lg border-2 transition-all cursor-pointer hover:shadow-xl ${
        isSelected ? 'border-green-500 bg-green-50' : 'border-green-100 hover:border-green-300'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-green-800 mb-1">
            {provider.business_name}
          </h3>
          <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
            <MapPin className="w-4 h-4" />
            <span>{provider.address}</span>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-500 fill-current" />
              <span className="font-medium">{provider.rating.toFixed(1)}</span>
              <span className="text-gray-500">({provider.total_reviews})</span>
            </div>
            {distance && (
              <div className="flex items-center space-x-1 text-green-600">
                <Navigation className="w-4 h-4" />
                <span className="font-medium">{formatDistance(distance)}</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="text-right">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2">
            <MapPin className="w-6 h-6 text-green-600" />
          </div>
          {provider.is_active ? (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
              Available
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
              <div className="w-2 h-2 bg-gray-400 rounded-full mr-1"></div>
              Busy
            </span>
          )}
        </div>
      </div>

      {/* Services offered */}
      {provider.services_offered && provider.services_offered.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Services:</h4>
          <div className="flex flex-wrap gap-2">
            {provider.services_offered.slice(0, 3).map((service) => (
              <span
                key={service.id}
                className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full"
              >
                {service.service_category?.name}
              </span>
            ))}
            {provider.services_offered.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                +{provider.services_offered.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Pricing and ETA */}
      <div className="flex items-center justify-between mb-4">
        {estimatedPrice && (
          <div className="text-lg font-bold text-green-700">
            {formatPrice(estimatedPrice)}
          </div>
        )}
        <div className="flex items-center space-x-1 text-sm text-gray-600">
          <Clock className="w-4 h-4" />
          <span>~{Math.round((distance || 0) * 2 + 15)} min</span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        {!showBookButton ? (
          <button
          onClick={(e) => {
            e.stopPropagation();
            onGetDirections();
          }}
          className="flex-1 bg-green-100 hover:bg-green-200 text-green-700 py-2 px-4 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
          >
          <Navigation className="w-4 h-4" />
          <span>Directions</span>
          </button>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onBook && onBook();
            }}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
          >
            <span>Book Now</span>
          </button>
        )}
        
        {!showBookButton && (
          <button
          onClick={(e) => {
            e.stopPropagation();
            // Handle call action
            alert(`Calling ${provider.business_name}...`);
          }}
          className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 py-2 px-4 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
          >
          <Phone className="w-4 h-4" />
          <span>Call</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default ServiceProviderCard;