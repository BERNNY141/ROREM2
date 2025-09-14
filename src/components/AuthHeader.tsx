import React from 'react';
import { Car } from 'lucide-react';

const AuthHeader: React.FC = () => {
  return (
    <header className="bg-white/95 backdrop-blur-sm shadow-lg border-b-2 border-green-200">
      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-center">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center">
              <Car className="w-8 h-8 text-white" />
            </div>
            <div className="text-center">
              <h1 className="text-3xl font-bold text-green-800">ROREM</h1>
              <p className="text-sm text-green-600 font-medium tracking-wide">ROADSIDE REMEDY</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AuthHeader;