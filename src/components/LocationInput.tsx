import React, { useState } from 'react';
import { MapPin, Navigation, Search } from 'lucide-react';

interface LocationInputProps {
  onLocationConfirm?: (location: { latitude: number; longitude: number; address: string }) => void;
  initialLocation?: { latitude: number; longitude: number };
}

const LocationInput: React.FC<LocationInputProps> = ({ onLocationConfirm, initialLocation }) => {
  const [location, setLocation] = useState('');
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(
    initialLocation || null
  );

  const handleUseCurrentLocation = () => {
    setUseCurrentLocation(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };
          setCoordinates(coords);
          setLocation(`${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`);
          setUseCurrentLocation(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setLocation('Unable to get current location');
          setUseCurrentLocation(false);
        }
      );
    } else {
      setLocation('Geolocation not supported');
      setUseCurrentLocation(false);
    }
  };

  const handleConfirmLocation = () => {
    if (coordinates && location && onLocationConfirm) {
      onLocationConfirm({
        ...coordinates,
        address: location
      });
    }
  };

  // Set initial location if provided
  React.useEffect(() => {
    if (initialLocation && !location) {
      setCoordinates(initialLocation);
      setLocation(`${initialLocation.latitude.toFixed(6)}, ${initialLocation.longitude.toFixed(6)}`);
    }
  }, [initialLocation, location]);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100 max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-green-800 mb-2">Your Location</h3>
        <p className="text-gray-600">Help us find you quickly for faster service</p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-600" />
          <input
            type="text"
            placeholder="Enter your address or landmark"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border-2 border-green-200 rounded-xl focus:outline-none focus:border-green-500 text-lg"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleUseCurrentLocation}
            disabled={useCurrentLocation}
            className="flex-1 bg-green-100 hover:bg-green-200 text-green-700 py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <Navigation className="w-5 h-5" />
            <span>{useCurrentLocation ? 'Getting Location...' : 'Use Current Location'}</span>
          </button>
          
          <button 
            onClick={handleConfirmLocation}
            disabled={!coordinates || !location}
            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
          >
            <Search className="w-5 h-5" />
            <span>Confirm Location</span>
          </button>
        </div>
      </div>

      <div className="mt-6 p-4 bg-green-50 rounded-xl">
        <h4 className="font-bold text-green-800 mb-2">Location Tips:</h4>
        <ul className="text-sm text-green-700 space-y-1">
          <li>• Be as specific as possible with landmarks</li>
          <li>• Include direction of travel if on a highway</li>
          <li>• Mention your vehicle color and model</li>
        </ul>
      </div>
    </div>
  );
};

export default LocationInput;