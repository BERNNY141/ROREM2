import React, { useState } from 'react';
import { Truck, Settings, Wrench, Droplets, Package } from 'lucide-react';
import { ServiceCategory } from '../lib/supabase';
import ServiceSelectionModal from './ServiceSelectionModal';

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
  'Towing': 'bg-red-100 text-red-700',
  'Vulcanizing': 'bg-orange-100 text-orange-700',
  'Spare Parts': 'bg-blue-100 text-blue-700',
  'Mechanic': 'bg-purple-100 text-purple-700',
  'Car Wash': 'bg-cyan-100 text-cyan-700',
};

// ETA mapping for service categories
const serviceETAs: Record<string, string> = {
  'Towing': '30-45 min',
  'Vulcanizing': '25-35 min',
  'Spare Parts': '15-30 min',
  'Mechanic': '30-60 min',
  'Car Wash': '20-40 min',
};

interface ServiceSelectionProps {
  categories: ServiceCategory[];
  onServiceSelect?: (serviceId: string) => void;
  selectedService?: string;
  showPricing?: boolean;
  distance?: number;
  loading?: boolean;
}

const ServiceSelection: React.FC<ServiceSelectionProps> = ({
  categories,
  onServiceSelect,
  selectedService,
  showPricing = true,
  distance = 0,
  loading = false
}) => {
  const [localSelectedService, setLocalSelectedService] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const currentSelected = selectedService || localSelectedService;

  const handleServiceSelect = (serviceId: string) => {
    if (onServiceSelect) {
      onServiceSelect(serviceId);
    } else {
      setLocalSelectedService(serviceId);
      // Simulate service request for standalone usage
      setTimeout(() => {
        alert(`${serviceId} service selected! Searching for nearby providers...`);
        setLocalSelectedService(null);
      }, 1500);
    }
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleModalServiceSelect = (serviceId: string) => {
    handleServiceSelect(serviceId);
  };

  const calculatePrice = (category: ServiceCategory) => {
    if (!showPricing) return null;
    const totalPrice = category.base_price + (category.price_per_km * distance);
    return totalPrice;
  };

  return (
    <>
    <section className="container mx-auto px-4">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-green-800 mb-4">Choose Your Service</h2>
        <p className="text-gray-600 text-lg mb-6">Select the type of assistance you need</p>
        
        {/* Quick Service Selection Button */}
        <button
          onClick={handleOpenModal}
          className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg"
        >
          Select Service
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {categories.map((category) => {
          const IconComponent = serviceIcons[category.name] || Wrench;
          const isSelected = currentSelected === category.id;
          const estimatedPrice = calculatePrice(category);
          const colorClass = serviceColors[category.name] || 'bg-gray-100 text-gray-700';
          const eta = serviceETAs[category.name] || '30-45 min';
          
          return (
            <div
              key={category.id}
              className={`bg-white rounded-2xl p-6 shadow-lg border-2 transition-all cursor-pointer transform hover:scale-105 ${
                isSelected 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-green-100 hover:border-green-300'
              }`}
              onClick={() => handleServiceSelect(category.id)}
            >
              <div className="text-center mb-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  isSelected ? 'bg-green-200' : 'bg-green-100'
                }`}>
                  <IconComponent className={`w-8 h-8 ${
                    isSelected ? 'text-green-700' : 'text-green-600'
                  }`} />
                </div>
                <h3 className="text-xl font-bold text-green-800 mb-2">{category.name}</h3>
                <p className="text-gray-600 mb-4">{category.description || 'Professional service available'}</p>
              </div>

              <div className="flex justify-between items-center text-sm mb-4">
                {estimatedPrice !== null ? (
                  <span className="text-green-700 font-bold">
                    {estimatedPrice > 0 ? `$${estimatedPrice.toFixed(2)}` : 'Quote on request'}
                  </span>
                ) : (
                  <span className="text-green-700 font-bold">Available</span>
                )}
                <span className="text-gray-500">ETA: {eta}</span>
              </div>

              <button
                className={`w-full py-3 rounded-xl font-bold transition-all ${
                  isSelected
                    ? 'bg-green-600 text-white'
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
                disabled={isSelected}
              >
                {isSelected ? 'Selecting...' : 'Select Service'}
              </button>
            </div>
          );
        })}
      </div>
    </section>

    {/* Service Selection Modal */}
    <ServiceSelectionModal
      isOpen={isModalOpen}
      onClose={handleCloseModal}
      categories={categories}
      onServiceSelect={handleModalServiceSelect}
      selectedService={currentSelected}
      distance={distance}
      loading={loading}
    />
    </>
  );
};

export default ServiceSelection;