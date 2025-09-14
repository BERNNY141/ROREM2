import React, { useState } from 'react';
import { Phone, Plus, Edit2, Trash2, User } from 'lucide-react';
import EmergencyContactsManager from './EmergencyContactsManager';

interface Contact {
  id: number;
  name: string;
  phone: string;
  relationship: string;
}

const EmergencyContacts: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([
    { id: 1, name: 'John Smith', phone: '(555) 123-4567', relationship: 'Spouse' },
    { id: 2, name: 'Mary Johnson', phone: '(555) 987-6543', relationship: 'Family' },
    { id: 3, name: 'Bob Wilson', phone: '(555) 456-7890', relationship: 'Friend' }
  ]);
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '', relationship: '' });
  const [isManagerOpen, setIsManagerOpen] = useState(false);

  const handleAddContact = () => {
    if (newContact.name && newContact.phone && newContact.relationship) {
      const contact: Contact = {
        id: Date.now(),
        ...newContact
      };
      setContacts([...contacts, contact]);
      setNewContact({ name: '', phone: '', relationship: '' });
      setIsAddingContact(false);
    }
  };

  const handleDeleteContact = (id: number) => {
    setContacts(contacts.filter(contact => contact.id !== id));
  };

  const handleCallContact = (phone: string) => {
    // Simulate calling the contact
    alert(`Calling ${phone}...`);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-green-800 mb-4">Emergency Contacts</h1>
        <p className="text-gray-600 text-lg">Manage your emergency contact list</p>
      </div>

      <div className="mb-6">
        <button
          onClick={() => setIsManagerOpen(true)}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Manage Emergency Setup</span>
        </button>
      </div>

      {isAddingContact && (
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100 mb-6">
          <h3 className="text-lg font-bold text-green-800 mb-4">Add New Contact</h3>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              value={newContact.name}
              onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:outline-none focus:border-green-500"
            />
            <input
              type="tel"
              placeholder="Phone Number"
              value={newContact.phone}
              onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:outline-none focus:border-green-500"
            />
            <select
              value={newContact.relationship}
              onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:outline-none focus:border-green-500"
            >
              <option value="">Select Relationship</option>
              <option value="Spouse">Spouse</option>
              <option value="Family">Family</option>
              <option value="Friend">Friend</option>
              <option value="Colleague">Colleague</option>
              <option value="Other">Other</option>
            </select>
            <div className="flex gap-3">
              <button
                onClick={handleAddContact}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium transition-colors"
              >
                Add Contact
              </button>
              <button
                onClick={() => setIsAddingContact(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {contacts.map((contact) => (
          <div key={contact.id} className="bg-white rounded-2xl p-6 shadow-lg border border-green-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-green-800">{contact.name}</h3>
                  <p className="text-gray-600">{contact.phone}</p>
                  <p className="text-sm text-gray-500">{contact.relationship}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleCallContact(contact.phone)}
                  className="p-3 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-colors"
                >
                  <Phone className="w-5 h-5" />
                </button>
                <button className="p-3 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-xl transition-colors">
                  <Edit2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleDeleteContact(contact.id)}
                  className="p-3 bg-red-100 hover:bg-red-200 text-red-600 rounded-xl transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {contacts.length === 0 && (
        <div className="text-center py-12">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-600 mb-2">No Emergency Contacts</h3>
          <p className="text-gray-500">Add contacts who can help in case of emergency</p>
        </div>
      )}

      {/* Emergency Contacts Manager Modal */}
      <EmergencyContactsManager
        isOpen={isManagerOpen}
        onClose={() => setIsManagerOpen(false)}
      />
    </div>
  );
};

export default EmergencyContacts;