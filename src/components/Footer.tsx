import React from 'react';
import { Phone, Mail, MapPin, Shield } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-green-800 text-white py-12 mt-16">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">ROREM</h3>
            <p className="text-green-200 mb-4">
              Your trusted roadside assistance partner, available 24/7 to get you back on the road safely.
            </p>
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-green-400" />
              <span className="text-green-200">Licensed & Insured</span>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Services</h4>
            <ul className="space-y-2 text-green-200">
              <li>• Towing Service</li>
              <li>• Jump Start</li>
              <li>• Tire Change</li>
              <li>• Lockout Service</li>
              <li>• Fuel Delivery</li>
              <li>• Minor Repairs</li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Info</h4>
            <div className="space-y-3 text-green-200">
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4" />
                <span>(555) ROREM-911</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4" />
                <span>help@rorem.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4" />
                <span>Serving nationwide</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Emergency</h4>
            <button className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold transition-colors mb-4">
              Emergency Call
            </button>
            <p className="text-green-200 text-sm">
              Available 24 hours a day, 7 days a week, 365 days a year.
            </p>
          </div>
        </div>

        <div className="border-t border-green-700 mt-8 pt-8 text-center">
          <p className="text-green-200">
            &copy; 2025 ROREM - Roadside Remedy. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;