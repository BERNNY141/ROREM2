import React, { useState } from 'react';
import { Plus, Edit2, Trash2, User, Phone, Heart, AlertTriangle, X } from 'lucide-react';
import { useEmergencyContacts } from '../hooks/useEmergencyContacts';

interface EmergencyContactsManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

const EmergencyContactsManager: React.FC<EmergencyContactsManagerProps> = ({ isOpen, onClose }) => {
  const {
    personalContacts,
    medicalInfo,
    addPersonalContact,
    removePersonalContact,
    updatePersonalContact,
    updateMedicalInfo
  } = useEmergencyContacts();

  const [activeTab, setActiveTab] = useState<'contacts' | 'medical'>('contacts');
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [editingContact, setEditingContact] = useState<string | null>(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    relationship: '',
    isPrimary: false,
    medicalInfo: ''
  });

  const [medicalForm, setMedicalForm] = useState({
    allergies: medicalInfo?.allergies?.join(', ') || '',
    medications: medicalInfo?.medications?.join(', ') || '',
    conditions: medicalInfo?.conditions?.join(', ') || '',
    bloodType: medicalInfo?.bloodType || '',
    emergencyMedicalInfo: medicalInfo?.emergencyMedicalInfo || ''
  });

  if (!isOpen) return null;

  const handleAddContact = () => {
    if (contactForm.name && contactForm.phone) {
      addPersonalContact({
        name: contactForm.name,
        phone: contactForm.phone,
        relationship: contactForm.relationship,
        isPrimary: contactForm.isPrimary,
        medicalInfo: contactForm.medicalInfo || undefined
      });
      
      setContactForm({
        name: '',
        phone: '',
        relationship: '',
        isPrimary: false,
        medicalInfo: ''
      });
      setIsAddingContact(false);
    }
  };

  const handleEditContact = (contactId: string) => {
    const contact = personalContacts.find(c => c.id === contactId);
    if (contact) {
      setContactForm({
        name: contact.name,
        phone: contact.phone,
        relationship: contact.relationship,
        isPrimary: contact.isPrimary,
        medicalInfo: contact.medicalInfo || ''
      });
      setEditingContact(contactId);
    }
  };

  const handleUpdateContact = () => {
    if (editingContact && contactForm.name && contactForm.phone) {
      updatePersonalContact(editingContact, {
        name: contactForm.name,
        phone: contactForm.phone,
        relationship: contactForm.relationship,
        isPrimary: contactForm.isPrimary,
        medicalInfo: contactForm.medicalInfo || undefined
      });
      
      setContactForm({
        name: '',
        phone: '',
        relationship: '',
        isPrimary: false,
        medicalInfo: ''
      });
      setEditingContact(null);
    }
  };

  const handleSaveMedicalInfo = () => {
    updateMedicalInfo({
      allergies: medicalForm.allergies.split(',').map(item => item.trim()).filter(Boolean),
      medications: medicalForm.medications.split(',').map(item => item.trim()).filter(Boolean),
      conditions: medicalForm.conditions.split(',').map(item => item.trim()).filter(Boolean),
      bloodType: medicalForm.bloodType || undefined,
      emergencyMedicalInfo: medicalForm.emergencyMedicalInfo || undefined
    });
    
    alert('Medical information saved successfully!');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">Emergency Setup</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('contacts')}
            className={`flex-1 py-4 px-6 font-medium transition-colors ${
              activeTab === 'contacts'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Emergency Contacts
          </button>
          <button
            onClick={() => setActiveTab('medical')}
            className={`flex-1 py-4 px-6 font-medium transition-colors ${
              activeTab === 'medical'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Medical Information
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Emergency Contacts Tab */}
          {activeTab === 'contacts' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-800">Personal Emergency Contacts</h3>
                <button
                  onClick={() => setIsAddingContact(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Contact</span>
                </button>
              </div>

              {/* Add/Edit Contact Form */}
              {(isAddingContact || editingContact) && (
                <div className="bg-gray-50 rounded-xl p-4 mb-6">
                  <h4 className="font-bold text-gray-800 mb-4">
                    {editingContact ? 'Edit Contact' : 'Add New Contact'}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                    />
                    <select
                      value={contactForm.relationship}
                      onChange={(e) => setContactForm({ ...contactForm, relationship: e.target.value })}
                      className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                    >
                      <option value="">Select Relationship</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Parent">Parent</option>
                      <option value="Child">Child</option>
                      <option value="Sibling">Sibling</option>
                      <option value="Friend">Friend</option>
                      <option value="Doctor">Doctor</option>
                      <option value="Other">Other</option>
                    </select>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="isPrimary"
                        checked={contactForm.isPrimary}
                        onChange={(e) => setContactForm({ ...contactForm, isPrimary: e.target.checked })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <label htmlFor="isPrimary" className="text-sm font-medium text-gray-700">
                        Primary Emergency Contact
                      </label>
                    </div>
                  </div>
                  <textarea
                    placeholder="Additional medical or contact information (optional)"
                    value={contactForm.medicalInfo}
                    onChange={(e) => setContactForm({ ...contactForm, medicalInfo: e.target.value })}
                    rows={3}
                    className="w-full mt-4 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={editingContact ? handleUpdateContact : handleAddContact}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                    >
                      {editingContact ? 'Update Contact' : 'Add Contact'}
                    </button>
                    <button
                      onClick={() => {
                        setIsAddingContact(false);
                        setEditingContact(null);
                        setContactForm({
                          name: '',
                          phone: '',
                          relationship: '',
                          isPrimary: false,
                          medicalInfo: ''
                        });
                      }}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Contacts List */}
              <div className="space-y-4">
                {personalContacts.map((contact) => (
                  <div key={contact.id} className="bg-white border-2 border-gray-200 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-gray-800">{contact.name}</h4>
                            {contact.isPrimary && (
                              <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                                Primary
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600">{contact.phone}</p>
                          <p className="text-sm text-gray-500">{contact.relationship}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => window.location.href = `tel:${contact.phone}`}
                          className="p-2 bg-green-100 hover:bg-green-200 text-green-600 rounded-lg transition-colors"
                        >
                          <Phone className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditContact(contact.id)}
                          className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => removePersonalContact(contact.id)}
                          className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {personalContacts.length === 0 && (
                  <div className="text-center py-8">
                    <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-gray-600 mb-2">No Emergency Contacts</h3>
                    <p className="text-gray-500">Add contacts who can help in case of emergency</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Medical Information Tab */}
          {activeTab === 'medical' && (
            <div>
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-800 mb-2">Medical Information</h3>
                <p className="text-gray-600">This information will be shared with emergency responders if needed.</p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Blood Type
                  </label>
                  <select
                    value={medicalForm.bloodType}
                    onChange={(e) => setMedicalForm({ ...medicalForm, bloodType: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Select Blood Type</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Allergies (separate with commas)
                  </label>
                  <textarea
                    value={medicalForm.allergies}
                    onChange={(e) => setMedicalForm({ ...medicalForm, allergies: e.target.value })}
                    placeholder="e.g., Penicillin, Peanuts, Shellfish"
                    rows={3}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Medications (separate with commas)
                  </label>
                  <textarea
                    value={medicalForm.medications}
                    onChange={(e) => setMedicalForm({ ...medicalForm, medications: e.target.value })}
                    placeholder="e.g., Aspirin 81mg daily, Lisinopril 10mg"
                    rows={3}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Medical Conditions (separate with commas)
                  </label>
                  <textarea
                    value={medicalForm.conditions}
                    onChange={(e) => setMedicalForm({ ...medicalForm, conditions: e.target.value })}
                    placeholder="e.g., Diabetes, Hypertension, Asthma"
                    rows={3}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Emergency Medical Information
                  </label>
                  <textarea
                    value={medicalForm.emergencyMedicalInfo}
                    onChange={(e) => setMedicalForm({ ...medicalForm, emergencyMedicalInfo: e.target.value })}
                    placeholder="Any critical information emergency responders should know immediately"
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  onClick={handleSaveMedicalInfo}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
                >
                  <Heart className="w-5 h-5" />
                  <span>Save Medical Information</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmergencyContactsManager;