import React, { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, ProviderProfile } from '../lib/supabase';
import { 
  Settings, 
  User as UserIcon, 
  Building, 
  DollarSign, 
  MapPin, 
  Clock, 
  Star, 
  Phone, 
  Mail, 
  Edit3, 
  Save, 
  X,
  LogOut,
  Trash2,
  AlertTriangle
} from 'lucide-react';

interface ProviderDashboardProps {
  user: User;
  onSignOut: () => void;
  onRoleChange: () => void;
}

const ProviderDashboard: React.FC<ProviderDashboardProps> = ({ 
  user, 
  onSignOut, 
  onRoleChange 
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'services' | 'settings'>('overview');
  const [providerProfile, setProviderProfile] = useState<ProviderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [editForm, setEditForm] = useState({
    business_name: '',
    business_description: '',
    business_phone: '',
    business_email: '',
    business_address: '',
    city: '',
    region: '',
    hourly_rate: 0,
    callout_fee: 0,
    emergency_rate: 0,
    emergency_available: false,
    operating_hours: {}
  });

  useEffect(() => {
    fetchProviderProfile();
  }, [user.id]);

  const fetchProviderProfile = async () => {
    try {
      setLoading(true);
      
      const { data: profile, error } = await supabase
        .from('app_e3a0cf4375_provider_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error fetching provider profile:', error);
      } else {
        setProviderProfile(profile);
        setEditForm({
          business_name: profile.business_name || '',
          business_description: profile.business_description || '',
          business_phone: profile.business_phone || '',
          business_email: profile.business_email || '',
          business_address: profile.business_address || '',
          city: profile.city || '',
          region: profile.region || '',
          hourly_rate: profile.hourly_rate || 0,
          callout_fee: profile.callout_fee || 0,
          emergency_rate: profile.emergency_rate || 0,
          emergency_available: profile.emergency_available || false,
          operating_hours: profile.operating_hours || {}
        });
      }
    } catch (error) {
      console.error('Error fetching provider profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      
      const { error } = await supabase
        .from('app_e3a0cf4375_provider_profiles')
        .update({
          business_name: editForm.business_name,
          business_description: editForm.business_description,
          business_phone: editForm.business_phone,
          business_email: editForm.business_email,
          business_address: editForm.business_address,
          city: editForm.city,
          region: editForm.region,
          hourly_rate: editForm.hourly_rate,
          callout_fee: editForm.callout_fee,
          emergency_rate: editForm.emergency_rate,
          emergency_available: editForm.emergency_available,
          operating_hours: editForm.operating_hours,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (error) {
        throw error;
      }

      await fetchProviderProfile();
      setEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      // First, update user profile to remove service provider status
      const { error: profileError } = await supabase
        .from('app_e3a0cf4375_user_profiles')
        .update({ is_service_provider: false })
        .eq('user_id', user.id);

      if (profileError) throw profileError;

      // Delete provider profile (this will cascade due to foreign key constraints)
      const { error: deleteError } = await supabase
        .from('app_e3a0cf4375_provider_profiles')
        .delete()
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;

      alert('Provider account deleted successfully. You are now a customer.');
      onRoleChange(); // This will refresh the user role and redirect to customer dashboard
    } catch (error) {
      console.error('Error deleting provider account:', error);
      alert('Failed to delete account. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-700 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-green-600">ROREM</h1>
              <span className="ml-4 px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                Provider Dashboard
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                {providerProfile?.business_name || user.email}
              </span>
              <button
                onClick={onSignOut}
                className="flex items-center space-x-2 text-gray-700 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <nav className="bg-white rounded-lg shadow-sm p-4">
              <ul className="space-y-2">
                <li>
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === 'overview'
                        ? 'bg-green-100 text-green-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Settings className="w-5 h-5" />
                    <span>Overview</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('profile')}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === 'profile'
                        ? 'bg-green-100 text-green-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <UserIcon className="w-5 h-5" />
                    <span>Business Profile</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('services')}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === 'services'
                        ? 'bg-green-100 text-green-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Building className="w-5 h-5" />
                    <span>Services & Pricing</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('settings')}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === 'settings'
                        ? 'bg-green-100 text-green-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Settings className="w-5 h-5" />
                    <span>Account Settings</span>
                  </button>
                </li>
              </ul>
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Welcome back!</h2>
                  
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-600 text-sm font-medium">Rating</p>
                          <p className="text-2xl font-bold text-green-800">
                            {providerProfile?.rating?.toFixed(1) || '5.0'}
                          </p>
                        </div>
                        <Star className="w-8 h-8 text-green-600" />
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-blue-600 text-sm font-medium">Total Jobs</p>
                          <p className="text-2xl font-bold text-blue-800">
                            {providerProfile?.total_jobs || 0}
                          </p>
                        </div>
                        <Building className="w-8 h-8 text-blue-600" />
                      </div>
                    </div>
                    
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-purple-600 text-sm font-medium">Reviews</p>
                          <p className="text-2xl font-bold text-purple-800">
                            {providerProfile?.total_reviews || 0}
                          </p>
                        </div>
                        <UserIcon className="w-8 h-8 text-purple-600" />
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-bold text-gray-800 mb-2">Account Status</h3>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        providerProfile?.verified 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {providerProfile?.verified ? 'Verified' : 'Pending Verification'}
                      </span>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        providerProfile?.available 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {providerProfile?.available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">Business Profile</h2>
                  {!editing ? (
                    <button
                      onClick={() => setEditing(true)}
                      className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Edit Profile</span>
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        <span>{saving ? 'Saving...' : 'Save'}</span>
                      </button>
                      <button
                        onClick={() => setEditing(false)}
                        className="flex items-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Name
                    </label>
                    {editing ? (
                      <input
                        type="text"
                        value={editForm.business_name}
                        onChange={(e) => setEditForm({ ...editForm, business_name: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-gray-900">{providerProfile?.business_name || 'Not set'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Type
                    </label>
                    <p className="text-gray-900">{providerProfile?.business_type || 'Not set'}</p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Description
                    </label>
                    {editing ? (
                      <textarea
                        value={editForm.business_description}
                        onChange={(e) => setEditForm({ ...editForm, business_description: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-gray-900">{providerProfile?.business_description || 'Not set'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Phone
                    </label>
                    {editing ? (
                      <input
                        type="tel"
                        value={editForm.business_phone}
                        onChange={(e) => setEditForm({ ...editForm, business_phone: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-gray-900">{providerProfile?.business_phone || 'Not set'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Email
                    </label>
                    {editing ? (
                      <input
                        type="email"
                        value={editForm.business_email}
                        onChange={(e) => setEditForm({ ...editForm, business_email: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-gray-900">{providerProfile?.business_email || 'Not set'}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Address
                    </label>
                    {editing ? (
                      <input
                        type="text"
                        value={editForm.business_address}
                        onChange={(e) => setEditForm({ ...editForm, business_address: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-gray-900">{providerProfile?.business_address || 'Not set'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      City
                    </label>
                    {editing ? (
                      <input
                        type="text"
                        value={editForm.city}
                        onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-gray-900">{providerProfile?.city || 'Not set'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Region
                    </label>
                    {editing ? (
                      <input
                        type="text"
                        value={editForm.region}
                        onChange={(e) => setEditForm({ ...editForm, region: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-gray-900">{providerProfile?.region || 'Not set'}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Services Tab */}
            {activeTab === 'services' && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Services & Pricing</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Hourly Rate (GHS)
                    </label>
                    {editing ? (
                      <input
                        type="number"
                        value={editForm.hourly_rate}
                        onChange={(e) => setEditForm({ ...editForm, hourly_rate: parseFloat(e.target.value) || 0 })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-gray-900">₵{providerProfile?.hourly_rate || 0}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Callout Fee (GHS)
                    </label>
                    {editing ? (
                      <input
                        type="number"
                        value={editForm.callout_fee}
                        onChange={(e) => setEditForm({ ...editForm, callout_fee: parseFloat(e.target.value) || 0 })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-gray-900">₵{providerProfile?.callout_fee || 0}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Emergency Rate (GHS)
                    </label>
                    {editing ? (
                      <input
                        type="number"
                        value={editForm.emergency_rate}
                        onChange={(e) => setEditForm({ ...editForm, emergency_rate: parseFloat(e.target.value) || 0 })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    ) : (
                      <p className="text-gray-900">₵{providerProfile?.emergency_rate || 0}</p>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={editing ? editForm.emergency_available : providerProfile?.emergency_available}
                      onChange={(e) => editing && setEditForm({ ...editForm, emergency_available: e.target.checked })}
                      disabled={!editing}
                      className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Available for emergency services
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Account Settings</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <h3 className="font-medium text-gray-800">Account Status</h3>
                        <p className="text-sm text-gray-600">Manage your provider account status</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        providerProfile?.available 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {providerProfile?.available ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="border-t border-gray-200 pt-6">
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <h3 className="font-medium text-red-800 mb-2">Delete Provider Account</h3>
                            <p className="text-sm text-red-700 mb-4">
                              This will permanently delete your provider account and convert you back to a customer account. 
                              This action cannot be undone.
                            </p>
                            <button
                              onClick={() => setShowDeleteConfirm(true)}
                              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>Delete Provider Account</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center space-x-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-bold text-gray-800">Confirm Account Deletion</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete your provider account? This will:
            </p>
            <ul className="text-sm text-gray-600 mb-6 space-y-1">
              <li>• Remove all your business information</li>
              <li>• Convert your account back to customer status</li>
              <li>• This action cannot be undone</li>
            </ul>
            <div className="flex space-x-3">
              <button
                onClick={handleDeleteAccount}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                Yes, Delete Account
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderDashboard;