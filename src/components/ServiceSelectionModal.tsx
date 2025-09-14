import React, { useEffect } from 'react';
import { X, Clock, DollarSign, Info, CheckCircle } from 'lucide-react';
import { ServiceCategory } from '../lib/supabase';
import { Truck, Settings, Wrench, Droplets, Package } from 'lucide-react';

// Icon mapping for service categories
const serviceIcons: Record<string, any> = {
  'Towing': Truck,
  'Vulcanizing': Settings,
  'Spare Parts': Package,
  'Mechanic': Wrench,
  'Car Wash': Droplets,
};

// Color mapping for service categories
const serviceColors: Record<string, string> = {
  'Towing': 'bg-red-100 text-red-700 border-red-200',
  'Vulcanizing': 'bg-orange-100 text-orange-700 border-orange-200',
  'Spare Parts': 'bg-blue-100 text-blue-700 border-blue-200',
  'Mechanic': 'bg-purple-100 text-purple-700 border-purple-200',
  'Car Wash': 'bg-cyan-100 text-cyan-700 border-cyan-200',
};

// ETA mapping for service categories
const serviceETAs: Record<string, string> = {
  'Towing': '30-45 min',
  'Vulcanizing': '25-35 min',
  'Spare Parts': '15-30 min',
  'Mechanic': '30-60 min',
  'Car Wash': '20-40 min',
};

// Additional service details
const serviceDetails: Record<string, { features: string[], availability: string }> = {
  'Towing': {
    features: ['24/7 Emergency Service', 'Flatbed & Hook Towing', 'Long Distance Available', 'Motorcycle Towing'],
    availability: 'Available 24/7'
  },
  'Vulcanizing': {
    features: ['Tire Repair', 'Puncture Fixing', 'Valve Replacement', 'Emergency Roadside Service'],
    availability: 'Daily 6AM - 10PM'
  },
  'Spare Parts': {
    features: ['Genuine Parts', 'Compatible Alternatives', 'Same-day Delivery', 'Installation Service'],
    availability: 'Daily 8AM - 8PM'
  },
  'Mechanic': {
    features: ['Mobile Service', 'Diagnostic Testing', 'Engine Repair', 'Electrical Issues'],
    availability: 'Daily 7AM - 9PM'
  },
  'Car Wash': {
    features: ['Interior Cleaning', 'Exterior Wash', 'Wax & Polish', 'Engine Bay Cleaning'],
    availability: 'Daily 8AM - 6PM'
  },
};

interface ServiceSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: ServiceCategory[];
  onServiceSelect: (categoryId: string) => void;
  selectedService?: string;
  distance?: number;
  loading?: boolean;
}

const ServiceSelectionModal: React.FC<ServiceSelectionModalProps> = ({
  isOpen,
  onClose,
  categories,
  onServiceSelect,
  selectedService,
  distance = 0,
  loading = false
}) => {
  // Handle ESC key press
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Handle backdrop click
  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const calculatePrice = (category: ServiceCategory) => {
    const totalPrice = category.base_price + (category.price_per_km * distance);
    return totalPrice;
  };

  const handleServiceSelect = (categoryId: string) => {
    onServiceSelect(categoryId);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-green-50">
          <div>
            <h2 id="modal-title" className="text-2xl font-bold text-green-800">
              Choose Your Service
            </h2>
            <p className="text-green-600 mt-1">
              Select the type of assistance you need
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-green-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-green-500"
            aria-label="Close modal"
          >
            <X className="w-6 h-6 text-green-700" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {loading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading services...</p>
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-12">
              <Info className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-600 mb-2">No Services Available</h3>
              <p className="text-gray-500">Please try again later or contact support.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-6">
              {categories.map((category) => {
                const IconComponent = serviceIcons[category.name] || Wrench;
                const isSelected = selectedService === category.id;
                const estimatedPrice = calculatePrice(category);
                const colorClass = serviceColors[category.name] || 'bg-gray-100 text-gray-700 border-gray-200';
                const eta = serviceETAs[category.name] || '30-45 min';
                const details = serviceDetails[category.name] || { features: [], availability: 'Available' };

                return (
                  <div
                    key={category.id}
                    className={`bg-white rounded-xl border-2 transition-all cursor-pointer hover:shadow-lg ${
                      isSelected 
                        ? 'border-green-500 bg-green-50 shadow-lg' 
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                    onClick={() => handleServiceSelect(category.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleServiceSelect(category.id);
                      }
                    }}
                    aria-pressed={isSelected}
                  >
                    {/* Service Header */}
                    <div className="p-6 border-b border-gray-100">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            isSelected ? 'bg-green-200' : 'bg-green-100'
                          }`}>
                            <IconComponent className={`w-6 h-6 ${
                              isSelected ? 'text-green-700' : 'text-green-600'
                            }`} />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-800">{category.name}</h3>
                            <p className="text-gray-600 text-sm">{category.description}</p>
                          </div>
                        </div>
                        {isSelected && (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        )}
                      </div>

                      {/* Pricing and ETA */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                          <DollarSign className="w-4 h-4 text-green-600" />
                          <span className="text-lg font-bold text-green-700">
                            {estimatedPrice > 0 ? `$${estimatedPrice.toFixed(2)}` : 'Quote on request'}
                          </span>
                          {distance > 0 && (
                            <span className="text-sm text-gray-500">
                              (Base: ${category.base_price} + ${category.price_per_km}/km)
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-1 text-sm text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>ETA: {eta}</span>
                        </div>
                      </div>

                      {/* Availability */}
                      <div className="mb-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${colorClass}`}>
                          <div className="w-2 h-2 bg-current rounded-full mr-2"></div>
                          {details.availability}
                        </span>
                      </div>
                    </div>

                    {/* Service Features */}
                    <div className="p-6">
                      <h4 className="font-semibold text-gray-800 mb-3">Service Features:</h4>
                      <ul className="space-y-2">
                        {details.features.map((feature, index) => (
                          <li key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Select Button */}
                    <div className="p-6 pt-0">
                      <button
                        className={`w-full py-3 rounded-xl font-bold transition-all ${
                          isSelected
                            ? 'bg-green-600 text-white shadow-lg'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleServiceSelect(category.id);
                        }}
                      >
                        {isSelected ? 'Selected' : 'Select This Service'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <p className="text-sm text-gray-600">
            Need help choosing? Contact our support team for assistance.
          </p>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceSelectionModal;