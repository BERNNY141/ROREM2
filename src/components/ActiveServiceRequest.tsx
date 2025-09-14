import React, { useState, useEffect } from 'react';
import { ServiceRequest } from '../App';
import MapView from './MapView';
import { Clock, MapPin, Phone, User, AlertCircle, CheckCircle, X } from 'lucide-react';

interface ActiveServiceRequestProps {
  serviceRequest: ServiceRequest;
  onServiceComplete: () => void;
  onCancelService: () => void;
}

const ActiveServiceRequest: React.FC<ActiveServiceRequestProps> = ({
  serviceRequest,
  onServiceComplete,
  onCancelService,
}) => {
  const [estimatedArrival, setEstimatedArrival] = useState(30);
  const [providerLocation, setProviderLocation] = useState({
    latitude: serviceRequest.userLocation.latitude + 0.01,
    longitude: serviceRequest.userLocation.longitude + 0.01,
  });

  // Simulate provider movement and arrival countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setEstimatedArrival(prev => {
        if (prev <= 1) {
          // Service completed
          setTimeout(() => onServiceComplete(), 2000);
          return 0;
        }
        return prev - 1;
      });

      // Simulate provider moving closer
      setProviderLocation(prev => ({
        latitude: prev.latitude - 0.0001,
        longitude: prev.longitude - 0.0001,
      }));
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [onServiceComplete]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'accepted': return <CheckCircle className="w-4 h-4" />;
      case 'in_progress': return <User className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <X className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const mockProviderWithLocation = {
    ...serviceRequest.provider,
    location: { coordinates: [providerLocation.longitude, providerLocation.latitude] }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-green-100 overflow-hidden">
        {/* Header */}
        <div className="bg-green-50 p-6 border-b border-green-100">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-green-800">Active Service Request</h1>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(serviceRequest.status)}`}>
              {getStatusIcon(serviceRequest.status)}
              <span className="ml-1 capitalize">{serviceRequest.status.replace('_', ' ')}</span>
            </span>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Service Type:</p>
              <p className="font-bold text-green-800">{serviceRequest.serviceCategory.name}</p>
            </div>
            <div>
              <p className="text-gray-600">Estimated Cost:</p>
              <p className="font-bold text-green-800">${serviceRequest.estimatedPrice.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Provider Info */}
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Service Provider</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800">{serviceRequest.provider.business_name}</h4>
                <p className="text-gray-600">{serviceRequest.provider.address}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-yellow-500">★</span>
                  <span className="text-sm text-gray-600">
                    {serviceRequest.provider.rating.toFixed(1)} ({serviceRequest.provider.total_reviews} reviews)
                  </span>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => alert(`Calling ${serviceRequest.provider.business_name}...`)}
              className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-xl transition-colors"
            >
              <Phone className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ETA and Status */}
        <div className="p-6 border-b border-gray-100">
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">Estimated Arrival</h4>
              <p className="text-2xl font-bold text-blue-600">
                {estimatedArrival > 0 ? `${estimatedArrival} min` : 'Arrived!'}
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <MapPin className="w-8 h-8 text-green-600" />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">Your Location</h4>
              <p className="text-sm text-gray-600">{serviceRequest.address}</p>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Live Tracking</h3>
          <MapView
            userLocation={serviceRequest.userLocation}
            serviceProviders={[mockProviderWithLocation]}
            selectedProvider={mockProviderWithLocation}
            onProviderSelect={() => {}}
            className="h-64"
          />
        </div>

        {/* Actions */}
        <div className="p-6">
          <div className="flex gap-4">
            {serviceRequest.status === 'pending' && (
              <button
                onClick={onCancelService}
                className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 py-3 rounded-xl font-medium transition-colors"
              >
                Cancel Request
              </button>
            )}
            
            {estimatedArrival === 0 && (
              <button
                onClick={onServiceComplete}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium transition-colors"
              >
                Mark as Complete
              </button>
            )}
            
            <button
              onClick={() => alert(`Calling ${serviceRequest.provider.business_name}...`)}
              className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
            >
              <Phone className="w-5 h-5" />
              <span>Call Provider</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActiveServiceRequest;