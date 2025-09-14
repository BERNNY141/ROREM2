import React, { useState } from 'react';
import { Menu, X, Phone, User, LogOut, Car, MapPin, Users, CreditCard, UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface HeaderProps {
  user: any;
  onSignOut: () => void;
  activeSection: string;
  setActiveSection: (section: 'home' | 'marketplace' | 'history' | 'contacts') => void;
  isProvider?: boolean;
  onBecomeProvider?: () => void;
}

export default function Header({ 
  user, 
  onSignOut, 
  activeSection, 
  setActiveSection, 
  isProvider = false,
  onBecomeProvider 
}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      onSignOut();
      setIsMenuOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleNavigation = (section: 'home' | 'marketplace' | 'history' | 'contacts') => {
    setActiveSection(section);
    setIsMenuOpen(false);
  };

  const handleEmergencyCall = () => {
    // This would trigger the emergency call modal
    alert('Emergency call feature - would open emergency call modal');
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-green-600">ROREM</h1>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <button
              onClick={() => handleNavigation('home')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                activeSection === 'home' 
                  ? 'text-green-600 bg-green-50' 
                  : 'text-gray-700 hover:text-green-600'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => handleNavigation('marketplace')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                activeSection === 'marketplace' 
                  ? 'text-green-600 bg-green-50' 
                  : 'text-gray-700 hover:text-green-600'
              }`}
            >
              Marketplace
            </button>
            <button
              onClick={() => handleNavigation('history')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                activeSection === 'history' 
                  ? 'text-green-600 bg-green-50' 
                  : 'text-gray-700 hover:text-green-600'
              }`}
            >
              History
            </button>
            <button
              onClick={() => handleNavigation('contacts')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                activeSection === 'contacts' 
                  ? 'text-green-600 bg-green-50' 
                  : 'text-gray-700 hover:text-green-600'
              }`}
            >
              Contacts
            </button>
            {!isProvider && (
              <button
                onClick={() => {
                  if (onBecomeProvider) {
                    onBecomeProvider();
                  } else {
                    alert('Join as Provider feature - would navigate to provider registration');
                  }
                }}
                className="text-gray-700 hover:text-green-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Join as Provider
              </button>
            )}
          </nav>

          {/* Emergency Call Button & User Menu */}
          <div className="flex items-center space-x-4">
            {/* Emergency Call Button */}
            <button 
              onClick={handleEmergencyCall}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center space-x-2 transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span className="hidden sm:inline">Emergency</span>
            </button>

            {/* User Profile */}
            <div className="flex items-center space-x-2">
              <User className="w-8 h-8 text-gray-600" />
              <span className="hidden sm:inline text-sm text-gray-700">
                {user?.email || 'User'}
              </span>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={toggleMenu}
              className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-green-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-green-500"
              aria-expanded="false"
              aria-controls="mobile-menu"
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden" id="mobile-menu">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t border-gray-200">
            <button
              onClick={() => handleNavigation('marketplace')}
              className={`w-full text-left flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                activeSection === 'marketplace'
                  ? 'text-green-700 bg-green-100'
                  : 'text-gray-700 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <Car className="w-5 h-5 text-green-600" />
              <span>Request Help</span>
            </button>
            
            <button
              onClick={() => handleNavigation('marketplace')}
              className={`w-full text-left flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                activeSection === 'marketplace'
                  ? 'text-green-700 bg-green-100'
                  : 'text-gray-700 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <MapPin className="w-5 h-5 text-gray-600" />
              <span>Live Map</span>
            </button>
            
            <button
              onClick={() => handleNavigation('marketplace')}
              className="w-full text-left flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-colors"
            >
              <Users className="w-5 h-5 text-gray-600" />
              <span>Providers</span>
            </button>
            
            <button
              onClick={() => handleNavigation('history')}
              className={`w-full text-left flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                activeSection === 'history'
                  ? 'text-green-700 bg-green-100'
                  : 'text-gray-700 hover:text-green-600 hover:bg-green-50'
              }`}
            >
              <CreditCard className="w-5 h-5 text-gray-600" />
              <span>History</span>
            </button>
            
            <button
              onClick={() => {
                if (onBecomeProvider) {
                  onBecomeProvider();
                } else {
                  alert('Join as Provider feature - would navigate to provider registration');
                }
                setIsMenuOpen(false);
              }}
              className="w-full text-left flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 transition-colors"
            >
              <UserPlus className="w-5 h-5 text-gray-600" />
              <span>Join as Provider</span>
            </button>
            
            <button
              onClick={handleEmergencyCall}
              className="w-full text-left flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium text-red-700 hover:text-red-800 hover:bg-red-50 transition-colors border-t border-gray-200 mt-2 pt-4"
            >
              <Phone className="w-5 h-5 text-red-600" />
              <span>Emergency Call</span>
            </button>
          </div>
          
          {/* Sign Out Button */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-3 rounded-lg font-semibold transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}