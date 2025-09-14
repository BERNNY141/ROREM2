import React from 'react';
import { MapPin, Phone, Shield, Clock } from 'lucide-react';
import EmergencyCall from './EmergencyCall';

interface HeroProps {
  setActiveSection: (section: 'home' | 'marketplace' | 'history' | 'contacts') => void;
}

const Hero: React.FC<HeroProps> = ({ setActiveSection }) => {
  const [isEmergencyOpen, setIsEmergencyOpen] = React.useState(false);

  return (
    <>
      <section className="container mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-bold text-green-800 mb-4">
          Roadside Help
          <span className="block text-green-600">When You Need It</span>
        </h1>
        <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
          Fast, reliable roadside assistance 24/7. Get help with towing, jump starts, tire changes, and more.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <button 
            onClick={() => setIsEmergencyOpen(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2"
          >
            <Phone className="w-6 h-6" />
            <span>Emergency Call</span>
          </button>
          <button
            onClick={() => setActiveSection('marketplace')}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2"
          >
            <MapPin className="w-6 h-6" />
            <span>Find Services</span>
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100 text-center hover:shadow-xl transition-shadow">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-green-800 mb-2">24/7 Availability</h3>
          <p className="text-gray-600">Round-the-clock assistance whenever you need help on the road.</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100 text-center hover:shadow-xl transition-shadow">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-green-800 mb-2">Quick Response</h3>
          <p className="text-gray-600">Average response time of 30 minutes or less to get you back on track.</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100 text-center hover:shadow-xl transition-shadow">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-green-800 mb-2">Licensed & Insured</h3>
          <p className="text-gray-600">All our service providers are fully licensed and insured for your peace of mind.</p>
        </div>
      </div>
      </section>

      {/* Emergency Call Modal */}
      <EmergencyCall
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
      />
    </>
  );
};

export default Hero;