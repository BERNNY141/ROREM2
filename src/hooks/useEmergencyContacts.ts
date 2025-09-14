import { useState, useEffect } from 'react';

interface PersonalEmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
  medicalInfo?: string;
}

interface MedicalInfo {
  allergies: string[];
  medications: string[];
  conditions: string[];
  bloodType?: string;
  emergencyMedicalInfo?: string;
}

export const useEmergencyContacts = () => {
  const [personalContacts, setPersonalContacts] = useState<PersonalEmergencyContact[]>([]);
  const [medicalInfo, setMedicalInfo] = useState<MedicalInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEmergencyData();
  }, []);

  const loadEmergencyData = () => {
    try {
      // Load personal emergency contacts
      const savedContacts = localStorage.getItem('personalEmergencyContacts');
      if (savedContacts) {
        setPersonalContacts(JSON.parse(savedContacts));
      }

      // Load medical information
      const savedMedicalInfo = localStorage.getItem('emergencyMedicalInfo');
      if (savedMedicalInfo) {
        setMedicalInfo(JSON.parse(savedMedicalInfo));
      }
    } catch (error) {
      console.error('Failed to load emergency data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addPersonalContact = (contact: Omit<PersonalEmergencyContact, 'id'>) => {
    const newContact: PersonalEmergencyContact = {
      ...contact,
      id: `contact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    const updatedContacts = [...personalContacts, newContact];
    setPersonalContacts(updatedContacts);
    localStorage.setItem('personalEmergencyContacts', JSON.stringify(updatedContacts));
  };

  const removePersonalContact = (contactId: string) => {
    const updatedContacts = personalContacts.filter(contact => contact.id !== contactId);
    setPersonalContacts(updatedContacts);
    localStorage.setItem('personalEmergencyContacts', JSON.stringify(updatedContacts));
  };

  const updatePersonalContact = (contactId: string, updates: Partial<PersonalEmergencyContact>) => {
    const updatedContacts = personalContacts.map(contact =>
      contact.id === contactId ? { ...contact, ...updates } : contact
    );
    setPersonalContacts(updatedContacts);
    localStorage.setItem('personalEmergencyContacts', JSON.stringify(updatedContacts));
  };

  const updateMedicalInfo = (info: MedicalInfo) => {
    setMedicalInfo(info);
    localStorage.setItem('emergencyMedicalInfo', JSON.stringify(info));
  };

  const sendEmergencyAlert = async (message: string, location?: { lat: number; lng: number }) => {
    const primaryContacts = personalContacts.filter(contact => contact.isPrimary);
    
    if (primaryContacts.length === 0) {
      console.warn('No primary emergency contacts found');
      return false;
    }

    const alertMessage = `🚨 EMERGENCY ALERT 🚨\n\n${message}\n\n${
      location ? `Location: https://maps.google.com/?q=${location.lat},${location.lng}\n\n` : ''
    }${medicalInfo?.emergencyMedicalInfo ? `Medical Info: ${medicalInfo.emergencyMedicalInfo}\n\n` : ''}This is an automated emergency alert.`;

    try {
      // In a real app, this would send SMS or push notifications
      // For web app, we can use the Web Share API or show notification
      if (navigator.share) {
        await navigator.share({
          title: 'Emergency Alert',
          text: alertMessage
        });
        return true;
      } else {
        // Fallback: copy to clipboard and show alert
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(alertMessage);
          alert('Emergency message copied to clipboard. Please share with your emergency contacts.');
        } else {
          alert(`Please contact your emergency contacts:\n\n${alertMessage}`);
        }
        return true;
      }
    } catch (error) {
      console.error('Failed to send emergency alert:', error);
      return false;
    }
  };

  return {
    personalContacts,
    medicalInfo,
    loading,
    addPersonalContact,
    removePersonalContact,
    updatePersonalContact,
    updateMedicalInfo,
    sendEmergencyAlert
  };
};