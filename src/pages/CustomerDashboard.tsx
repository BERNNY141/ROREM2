import React, { useState } from 'react';
import Header from '../components/Header';
import Hero from '../components/Hero';
import ServiceMarketplace from '../components/ServiceMarketplace';
import ServiceHistory from '../components/ServiceHistory';
import EmergencyContacts from '../components/EmergencyContacts';
import ActiveServiceRequest from '../components/ActiveServiceRequest';
import GhanaPaymentModal from '../components/GhanaPaymentModal';
import RatingReviewModal from '../components/RatingReviewModal';
import Footer from '../components/Footer';
import { ServiceProvider, ServiceCategory } from '../lib/supabase';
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

interface CustomerDashboardProps {
  user: User;
  onSignOut: () => void;
  onBecomeProvider: () => void;
}

const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ 
  user, 
  onSignOut, 
  onBecomeProvider 
}) => {
  const [activeSection, setActiveSection] = useState<'home' | 'marketplace' | 'history' | 'contacts'>('home');
  const [currentServiceRequest, setCurrentServiceRequest] = useState<ServiceRequest | null>(null);
  const [paymentRequestId, setPaymentRequestId] = useState<string>('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [completedService, setCompletedService] = useState<ServiceRequest | null>(null);

  const handleServiceRequest = (
    serviceCategory: ServiceCategory, 
    provider: ServiceProvider, 
    userLocation: { latitude: number; longitude: number }, 
    address: string, 
    estimatedPrice: number
  ) => {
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
  };

  const handleCancelService = () => {
    if (currentServiceRequest) {
      setCurrentServiceRequest({ ...currentServiceRequest, status: 'cancelled' });
    }
    setCurrentServiceRequest(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        user={user} 
        onSignOut={onSignOut}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        isProvider={false}
        onBecomeProvider={onBecomeProvider}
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
};

export default CustomerDashboard;