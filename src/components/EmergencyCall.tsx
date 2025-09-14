import React, { useState, useEffect } from 'react';
import { Phone, MapPin, AlertTriangle, Clock, Navigation, X, Heart, Shield, Flame, Truck, Users, Guitar as Hospital } from 'lucide-react';

interface EmergencyContact {
  id: string;
  name: string;
  number: string;
  type: 'police' | 'fire' | 'medical' | 'roadside' | 'general' | 'disaster';
  description: string;
  available24h: boolean;
  icon: React.ComponentType<any>;
}

interface CountryEmergencyData {
  country: string;
  countryCode: string;
  flag: string;
  contacts: EmergencyContact[];
}

const emergencyData: Record<string, CountryEmergencyData> = {
  'GH': {
    country: 'Ghana',
    countryCode: 'GH',
    flag: '🇬🇭',
    contacts: [
      {
        id: 'gh-police',
        name: 'Ghana Police Service',
        number: '191',
        type: 'police',
        description: 'Emergency police assistance',
        available24h: true,
        icon: Shield
      },
      {
        id: 'gh-fire',
        name: 'Ghana Fire Service',
        number: '192',
        type: 'fire',
        description: 'Fire emergency and rescue',
        available24h: true,
        icon: Flame
      },
      {
        id: 'gh-ambulance',
        name: 'National Ambulance Service',
        number: '193',
        type: 'medical',
        description: 'Medical emergency and ambulance',
        available24h: true,
        icon: Heart
      },
      {
        id: 'gh-disaster',
        name: 'NADMO Emergency',
        number: '+233302784991',
        type: 'disaster',
        description: 'National Disaster Management',
        available24h: true,
        icon: AlertTriangle
      },
      {
        id: 'gh-roadside',
        name: 'AA Ghana Roadside',
        number: '+233302765543',
        type: 'roadside',
        description: 'Roadside assistance and towing',
        available24h: true,
        icon: Truck
      },
      {
        id: 'gh-general',
        name: 'Emergency Hotline',
        number: '999',
        type: 'general',
        description: 'General emergency services',
        available24h: true,
        icon: Phone
      }
    ]
  },
  'US': {
    country: 'United States',
    countryCode: 'US',
    flag: '🇺🇸',
    contacts: [
      {
        id: 'us-emergency',
        name: 'Emergency Services',
        number: '911',
        type: 'general',
        description: 'Police, Fire, Medical emergency',
        available24h: true,
        icon: Phone
      },
      {
        id: 'us-police',
        name: 'Police Department',
        number: '911',
        type: 'police',
        description: 'Police emergency services',
        available24h: true,
        icon: Shield
      },
      {
        id: 'us-fire',
        name: 'Fire Department',
        number: '911',
        type: 'fire',
        description: 'Fire and rescue services',
        available24h: true,
        icon: Flame
      },
      {
        id: 'us-medical',
        name: 'Emergency Medical',
        number: '911',
        type: 'medical',
        description: 'Medical emergency and ambulance',
        available24h: true,
        icon: Heart
      },
      {
        id: 'us-aaa',
        name: 'AAA Roadside Assistance',
        number: '1-800-222-4357',
        type: 'roadside',
        description: 'AAA roadside assistance and towing',
        available24h: true,
        icon: Truck
      },
      {
        id: 'us-poison',
        name: 'Poison Control',
        number: '1-800-222-1222',
        type: 'medical',
        description: 'Poison control center',
        available24h: true,
        icon: Hospital
      }
    ]
  },
  'GB': {
    country: 'United Kingdom',
    countryCode: 'GB',
    flag: '🇬🇧',
    contacts: [
      {
        id: 'uk-emergency',
        name: 'Emergency Services',
        number: '999',
        type: 'general',
        description: 'Police, Fire, Ambulance',
        available24h: true,
        icon: Phone
      },
      {
        id: 'uk-police',
        name: 'Police',
        number: '999',
        type: 'police',
        description: 'Police emergency',
        available24h: true,
        icon: Shield
      },
      {
        id: 'uk-fire',
        name: 'Fire Brigade',
        number: '999',
        type: 'fire',
        description: 'Fire and rescue',
        available24h: true,
        icon: Flame
      },
      {
        id: 'uk-ambulance',
        name: 'Ambulance Service',
        number: '999',
        type: 'medical',
        description: 'Medical emergency',
        available24h: true,
        icon: Heart
      },
      {
        id: 'uk-roadside',
        name: 'AA Roadside',
        number: '0800 88 77 66',
        type: 'roadside',
        description: 'AA roadside assistance',
        available24h: true,
        icon: Truck
      }
    ]
  },
  'DEFAULT': {
    country: 'International',
    countryCode: 'INT',
    flag: '🌍',
    contacts: [
      {
        id: 'int-emergency',
        name: 'International Emergency',
        number: '112',
        type: 'general',
        description: 'International emergency number',
        available24h: true,
        icon: Phone
      },
      {
        id: 'int-police',
        name: 'Local Police',
        number: '112',
        type: 'police',
        description: 'Local police services',
        available24h: true,
        icon: Shield
      },
      {
        id: 'int-medical',
        name: 'Medical Emergency',
        number: '112',
        type: 'medical',
        description: 'Medical emergency services',
        available24h: true,
        icon: Heart
      }
    ]
  }
};

interface EmergencyCallProps {
  isOpen: boolean;
  onClose: () => void;
}

const EmergencyCall: React.FC<EmergencyCallProps> = ({ isOpen, onClose }) => {
  const [location, setLocation] = useState<{ country: string; countryCode: string; city?: string; coordinates?: { lat: number; lng: number } } | null>(null);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmCall, setConfirmCall] = useState<EmergencyContact | null>(null);
  const [personalContacts, setPersonalContacts] = useState<Array<{ name: string; number: string }>>([]);

  useEffect(() => {
    if (isOpen) {
      detectLocation();
      loadPersonalEmergencyContacts();
    }
  }, [isOpen]);

  const detectLocation = async () => {
    setLoading(true);
    setError(null);

    try {
      // First try to get user's position
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            await getCountryFromCoordinates(latitude, longitude);
          },
          async (error) => {
            console.warn('Geolocation failed:', error);
            // Fallback to IP-based location
            await getCountryFromIP();
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutes
          }
        );
      } else {
        // Fallback to IP-based location
        await getCountryFromIP();
      }
    } catch (error) {
      console.error('Location detection failed:', error);
      setError('Unable to detect location. Using international emergency numbers.');
      setDefaultEmergencyContacts();
    }
  };

  const getCountryFromCoordinates = async (lat: number, lng: number) => {
    try {
      // Using a free geocoding service (you might want to use a more reliable paid service)
      const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`);
      const data = await response.json();
      
      const countryCode = data.countryCode;
      const country = data.countryName;
      const city = data.city || data.locality;

      setLocation({
        country,
        countryCode,
        city,
        coordinates: { lat, lng }
      });

      setEmergencyContactsForCountry(countryCode);
    } catch (error) {
      console.error('Geocoding failed:', error);
      await getCountryFromIP();
    }
  };

  const getCountryFromIP = async () => {
    try {
      const response = await fetch('https://ipapi.co/json/');
      const data = await response.json();
      
      setLocation({
        country: data.country_name,
        countryCode: data.country_code,
        city: data.city
      });

      setEmergencyContactsForCountry(data.country_code);
    } catch (error) {
      console.error('IP location failed:', error);
      setError('Unable to detect location. Using international emergency numbers.');
      setDefaultEmergencyContacts();
    }
  };

  const setEmergencyContactsForCountry = (countryCode: string) => {
    const countryData = emergencyData[countryCode] || emergencyData['DEFAULT'];
    setEmergencyContacts(countryData.contacts);
    setLoading(false);
  };

  const setDefaultEmergencyContacts = () => {
    setEmergencyContacts(emergencyData['DEFAULT'].contacts);
    setLoading(false);
  };

  const loadPersonalEmergencyContacts = () => {
    // In a real app, this would load from local storage or database
    const savedContacts = localStorage.getItem('emergencyContacts');
    if (savedContacts) {
      setPersonalContacts(JSON.parse(savedContacts));
    }
  };

  const handleEmergencyCall = (contact: EmergencyContact) => {
    setConfirmCall(contact);
  };

  const confirmEmergencyCall = (contact: EmergencyContact) => {
    // Create a tel: link to initiate the call
    const telLink = `tel:${contact.number}`;
    
    // Try to open the dialer
    try {
      window.location.href = telLink;
      
      // Also try using window.open as a fallback
      const callWindow = window.open(telLink, '_self');
      if (!callWindow) {
        // If popup is blocked, show the number for manual dialing
        alert(`Please call: ${contact.number}\n${contact.name}\n${contact.description}`);
      }
      
      // Send emergency alert to personal contacts
      sendEmergencyAlert(contact);
      
    } catch (error) {
      console.error('Failed to initiate call:', error);
      alert(`Please call: ${contact.number}\n${contact.name}\n${contact.description}`);
    }
    
    setConfirmCall(null);
  };

  const sendEmergencyAlert = async (contact: EmergencyContact) => {
    if (personalContacts.length > 0 && location?.coordinates) {
      const message = `EMERGENCY ALERT: I have called ${contact.name} (${contact.number}) for emergency assistance. My location: ${location.city}, ${location.country}. Coordinates: ${location.coordinates.lat}, ${location.coordinates.lng}`;
      
      // In a real app, this would send SMS or push notifications
      console.log('Emergency alert sent:', message);
      
      // For web app, we can try to use the Web Share API or show a modal
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'Emergency Alert',
            text: message
          });
        } catch (error) {
          console.log('Share failed:', error);
        }
      }
    }
  };

  const getContactTypeColor = (type: string) => {
    switch (type) {
      case 'police': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'fire': return 'bg-red-100 text-red-800 border-red-200';
      case 'medical': return 'bg-green-100 text-green-800 border-green-200';
      case 'roadside': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'disaster': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-red-800">Emergency</h2>
                <p className="text-red-600">Get help immediately</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* Location Info */}
          {location && (
            <div className="bg-blue-50 rounded-xl p-4 mb-6">
              <div className="flex items-center space-x-2 mb-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-blue-800">Your Location</span>
              </div>
              <p className="text-blue-700">
                {emergencyData[location.countryCode]?.flag} {location.city ? `${location.city}, ` : ''}{location.country}
              </p>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <Navigation className="w-8 h-8 text-blue-600 mx-auto mb-4 animate-spin" />
              <p className="text-gray-600">Detecting your location...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <p className="text-yellow-800">{error}</p>
              </div>
            </div>
          )}

          {/* Emergency Contacts */}
          {!loading && emergencyContacts.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Emergency Services</h3>
              
              {emergencyContacts.map((contact) => {
                const IconComponent = contact.icon;
                return (
                  <div
                    key={contact.id}
                    className="bg-white border-2 border-gray-200 rounded-xl p-4 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getContactTypeColor(contact.type)}`}>
                          <IconComponent className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-800">{contact.name}</h4>
                          <p className="text-gray-600 text-sm">{contact.description}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-lg font-bold text-red-600">{contact.number}</span>
                            {contact.available24h && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                <Clock className="w-3 h-3 mr-1" />
                                24/7
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleEmergencyCall(contact)}
                        className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-xl transition-colors flex items-center justify-center"
                      >
                        <Phone className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Personal Emergency Contacts */}
          {personalContacts.length > 0 && (
            <div className="mt-8">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Personal Emergency Contacts</h3>
              <div className="space-y-3">
                {personalContacts.map((contact, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                    <div className="flex items-center space-x-3">
                      <Users className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="font-medium text-gray-800">{contact.name}</p>
                        <p className="text-gray-600 text-sm">{contact.number}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => window.location.href = `tel:${contact.number}`}
                      className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Emergency Tips */}
          <div className="mt-8 bg-gray-50 rounded-xl p-4">
            <h4 className="font-bold text-gray-800 mb-2">Emergency Tips</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Stay calm and speak clearly</li>
              <li>• Provide your exact location</li>
              <li>• Describe the emergency clearly</li>
              <li>• Follow the operator's instructions</li>
              <li>• Don't hang up until told to do so</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Call Confirmation Modal */}
      {confirmCall && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Confirm Emergency Call</h3>
              <p className="text-gray-600 mb-4">
                You are about to call <strong>{confirmCall.name}</strong>
              </p>
              <p className="text-2xl font-bold text-red-600 mb-6">{confirmCall.number}</p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmCall(null)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => confirmEmergencyCall(confirmCall)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-medium transition-colors"
                >
                  Call Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyCall;