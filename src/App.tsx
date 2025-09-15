import React, { useState } from 'react';
import { useEffect } from 'react';
import { supabase } from './lib/supabase';
import AuthPage from './pages/AuthPage';
import Header from './components/Header';
import Hero from './components/Hero';
import ServiceMarketplace from './components/ServiceMarketplace';
import LocationInput from './components/LocationInput';
import EmergencyContacts from './components/EmergencyContacts';
import ServiceHistory from './components/ServiceHistory';
import ActiveServiceRequest from './components/ActiveServiceRequest';
import GhanaPaymentModal from './components/GhanaPaymentModal';
import RatingReviewModal from './components/RatingReviewModal';
import Footer from './components/Footer';
import { ServiceProvider, ServiceCategory } from './lib/supabase';
import { User } from '@supabase/supabase-js';

export interface ServiceRequest {
  id: string;
  serviceCategory: ServiceCategory;
  provider: ServiceProvider;
  userLocation: { latitude: number; longitude: number };
  address: string;
  estimatedPrice: number;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: Date;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<'home' | 'marketplace' | 'history' | 'contacts'>('home');
  const [currentServiceRequest, setCurrentServiceRequest] = useState<ServiceRequest | null>(null);
  const [requestStatus, setRequestStatus] = useState<'idle' | 'selectingService' | 'selectingProvider' | 'inProgress' | 'completed'>('idle');
  const [paymentRequestId, setPaymentRequestId] = useState<string>('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [completedService, setCompletedService] = useState<ServiceRequest | null>(null);

  // Check authentication status
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleServiceRequest = (serviceCategory: ServiceCategory, provider: ServiceProvider, userLocation: { latitude: number; longitude: number }, address: string, estimatedPrice: number) => {
    const newRequest: ServiceRequest = {
      id: `req_${Date.now()}`,
      serviceCategory,
      provider,
      userLocation,
      address,
      estimatedPrice,
      status: 'pending',
      createdAt: new Date(),
    };
    
    setCurrentServiceRequest(newRequest);
    setRequestStatus('inProgress');
    setActiveSection('home'); // Navigate to home to show active request
  };

  const handleServiceComplete = () => {
    if (currentServiceRequest) {
      const completedRequest = { ...currentServiceRequest, status: 'completed' as const };
      setCurrentServiceRequest(completedRequest);
      setCompletedService(completedRequest);
      
      // Create payment request
      const mockPaymentRequestId = `pay_${Date.now()}`;
      setPaymentRequestId(mockPaymentRequestId);
      setShowPaymentModal(true);
    }
  };

  const handlePaymentComplete = (paymentMethod: string, transactionId: string) => {
    setShowPaymentModal(false);
    setShowRatingModal(true);
  };

  const handleRatingComplete = () => {
    setShowRatingModal(false);
    setCurrentServiceRequest(null);
    setCompletedService(null);
    setRequestStatus('idle');
  };

  const handleCancelService = () => {
    if (currentServiceRequest) {
      setCurrentServiceRequest({ ...currentServiceRequest, status: 'cancelled' });
    }
    setCurrentServiceRequest(null);
    setRequestStatus('idle');
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-700 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Show auth page if user is not authenticated
  if (!user) {
    return <AuthPage />;
  }

  // Show main app if user is authenticated
  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        user={user} 
        onSignOut={handleSignOut}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />
      
      <main className="pt-20">
        {activeSection === 'home' && !currentServiceRequest && (
          <>
            <Hero setActiveSection={setActiveSection} />
          </>
        )}
        
        {activeSection === 'home' && currentServiceRequest && (
          <div className="container mx-auto px-4 py-8">
            <ActiveServiceRequest
              serviceRequest={currentServiceRequest}
              onServiceComplete={handleServiceComplete}
              onCancelService={handleCancelService}
            />
          </div>
        )}
        
        {activeSection === 'marketplace' && (
          <ServiceMarketplace onServiceRequest={handleServiceRequest} />
        )}
        
        {activeSection === 'history' && (
          <div className="container mx-auto px-4 py-8">
            <ServiceHistory onRateService={(service) => {
              setCompletedService(service);
              setShowRatingModal(true);
            }} />
          </div>
        )}
        
        {activeSection === 'contacts' && (
          <div className="container mx-auto px-4 py-8">
            <EmergencyContacts />
          </div>
        )}
      </main>
      
      {/* Payment Modal */}
      {showPaymentModal && completedService && (
        <GhanaPaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          amount={completedService.estimatedPrice}
          serviceName={completedService.serviceCategory.name}
          providerName={completedService.provider.business_name}
          paymentRequestId={paymentRequestId}
          onPaymentComplete={handlePaymentComplete}
        />
      )}

      {/* Rating Modal */}
      {showRatingModal && completedService && (
        <RatingReviewModal
          isOpen={showRatingModal}
          onClose={() => setShowRatingModal(false)}
          serviceRequest={completedService}
          onRatingComplete={handleRatingComplete}
        />
      )}
      
      <Footer />
    </div>
  );
}

export default App;