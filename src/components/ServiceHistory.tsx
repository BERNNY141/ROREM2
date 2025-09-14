import React from 'react';
import { Calendar, MapPin, DollarSign, CheckCircle, Clock } from 'lucide-react';
import { ServiceRequest } from '../App';

interface ServiceHistoryProps {
  onRateService?: (service: ServiceRequest) => void;
}

const ServiceHistory: React.FC<ServiceHistoryProps> = ({ onRateService }) => {
  // Mock service history data - in real app this would come from Supabase
  const mockServiceHistory: ServiceRequest[] = [
    {
      id: '1',
      serviceCategory: { id: 'jump-start', name: 'Jump Start Service', base_price: 50, price_per_km: 2 },
      provider: {
        id: '1',
        business_name: 'Mike Johnson Auto',
        address: '123 Main St, Downtown',
        rating: 4.8,
        total_reviews: 156,
        location: { coordinates: [-74.006, 40.7128] },
        is_active: true
      },
      userLocation: { latitude: 40.7128, longitude: -74.006 },
      address: '123 Main St, Downtown',
      estimatedPrice: 50.00,
      status: 'completed',
      createdAt: new Date('2024-01-15')
    },
    {
      id: '2',
      serviceCategory: { id: 'tire-change', name: 'Tire Change', base_price: 65, price_per_km: 1.5 },
      provider: {
        id: '2',
        business_name: 'Sarah Williams Tires',
        address: '456 Oak Avenue, Midtown',
        rating: 4.9,
        total_reviews: 203,
        location: { coordinates: [-74.006, 40.7128] },
        is_active: true
      },
      userLocation: { latitude: 40.7128, longitude: -74.006 },
      address: '456 Oak Avenue, Midtown',
      estimatedPrice: 65.00,
      status: 'completed',
      createdAt: new Date('2024-01-08')
    }
  ];

  const handleRateService = (service: ServiceRequest) => {
    if (onRateService) {
      onRateService(service);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-green-800 mb-4">Service History</h1>
        <p className="text-gray-600 text-lg">Your past roadside assistance requests</p>
      </div>

      <div className="space-y-4">
        {mockServiceHistory.map((service) => (
          <div key={service.id} className="bg-white rounded-2xl p-6 shadow-lg border border-green-100 hover:shadow-xl transition-shadow">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-green-800">{service.serviceCategory.name}</h3>
                    <p className="text-sm text-gray-500">Provider: {service.provider.business_name}</p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>{service.createdAt.toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-600">
                    <DollarSign className="w-4 h-4" />
                    <span>${service.estimatedPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-600 sm:col-span-2">
                    <MapPin className="w-4 h-4" />
                    <span>{service.address}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 md:mt-0 md:ml-6">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Completed
                </span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-green-100">
              <div className="flex gap-3">
                <button className="text-green-600 hover:text-green-700 font-medium text-sm transition-colors">
                  View Details & Receipt
                </button>
                <button 
                  onClick={() => handleRateService(service)}
                  className="text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors"
                >
                  Rate Service
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {mockServiceHistory.length === 0 && (
        <div className="text-center py-12">
          <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-600 mb-2">No Service History</h3>
          <p className="text-gray-500">Your completed services will appear here</p>
        </div>
      )}
    </div>
  );
};

export default ServiceHistory;