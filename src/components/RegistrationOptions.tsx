import React from 'react';
import { User, Wrench, LogIn } from 'lucide-react';

interface RegistrationOptionsProps {
  onCustomerRegister: () => void;
  onProviderRegister: () => void;
  onSignIn: () => void;
}

const RegistrationOptions: React.FC<RegistrationOptionsProps> = ({
  onCustomerRegister,
  onProviderRegister,
  onSignIn,
}) => {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Registration Options */}
      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* Customer Registration */}
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-green-100 text-center hover:shadow-xl transition-shadow">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <User className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-green-800 mb-4">Join as a Customer</h2>
          <p className="text-gray-600 mb-6 text-lg">
            Get quick roadside assistance whenever you need help. Access reliable service providers 24/7.
          </p>
          <ul className="text-left text-gray-600 mb-8 space-y-2">
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>24/7 emergency assistance</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Verified service providers</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Real-time tracking</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Secure payments</span>
            </li>
          </ul>
          <button
            onClick={onCustomerRegister}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg"
          >
            Register as Customer
          </button>
        </div>

        {/* Service Provider Registration */}
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-green-100 text-center hover:shadow-xl transition-shadow">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Wrench className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-green-800 mb-4">Become a Service Provider</h2>
          <p className="text-gray-600 mb-6 text-lg">
            Offer your services to those in need. Build your business and help drivers get back on the road.
          </p>
          <ul className="text-left text-gray-600 mb-8 space-y-2">
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Flexible working hours</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Steady income stream</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Customer management tools</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Payment processing</span>
            </li>
          </ul>
          <button
            onClick={onProviderRegister}
            className="w-full bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg"
          >
            Register as Provider
          </button>
        </div>
      </div>

      {/* Sign In Section */}
      <div className="text-center">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100 max-w-md mx-auto">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-8 h-8 text-gray-600" />
          </div>
          <h3 className="text-xl font-bold text-green-800 mb-2">Already have an account?</h3>
          <p className="text-gray-600 mb-4">Sign in to access your dashboard</p>
          <button
            onClick={onSignIn}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-medium transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegistrationOptions;