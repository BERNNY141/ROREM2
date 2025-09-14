import React, { useState } from 'react';
import AuthHeader from '../components/AuthHeader';
import RegistrationOptions from '../components/RegistrationOptions';
import SignInForm from '../components/SignInForm';
import RegistrationForm from '../components/RegistrationForm';

type AuthMode = 'welcome' | 'signin' | 'register-customer' | 'register-provider';

const AuthPage: React.FC = () => {
  const [authMode, setAuthMode] = useState<AuthMode>('welcome');

  const handleBackToWelcome = () => {
    setAuthMode('welcome');
  };

  const renderContent = () => {
    switch (authMode) {
      case 'signin':
        return (
          <div className="max-w-md mx-auto">
            <SignInForm onBack={handleBackToWelcome} />
          </div>
        );
      case 'register-customer':
        return (
          <div className="max-w-md mx-auto">
            <RegistrationForm 
              userType="customer" 
              onBack={handleBackToWelcome}
            />
          </div>
        );
      case 'register-provider':
        return (
          <div className="max-w-2xl mx-auto">
            <RegistrationForm 
              userType="provider" 
              onBack={handleBackToWelcome}
            />
          </div>
        );
      default:
        return (
          <>
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-6xl font-bold text-green-800 mb-4">
                Welcome to
                <span className="block text-green-600">ROREM</span>
              </h1>
              <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
                Your trusted roadside assistance platform. Get help when you need it or provide services to those in need.
              </p>
            </div>

            <RegistrationOptions
              onCustomerRegister={() => setAuthMode('register-customer')}
              onProviderRegister={() => setAuthMode('register-provider')}
              onSignIn={() => setAuthMode('signin')}
            />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      <AuthHeader />
      
      <main className="container mx-auto px-4 py-16">
        {renderContent()}
      </main>

      <footer className="text-center py-8 text-gray-600">
        <p>&copy; 2025 ROREM - Roadside Remedy. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default AuthPage;