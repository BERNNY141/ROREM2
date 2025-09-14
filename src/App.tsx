import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import AuthPage from './pages/AuthPage';
import CustomerDashboard from './pages/CustomerDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import { User } from '@supabase/supabase-js';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isProvider, setIsProvider] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  // Check authentication status and user role
  useEffect(() => {
    console.log('App: Starting authentication check...');
    
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('App: Session retrieved:', session ? 'User logged in' : 'No user');
      setUser(session?.user ?? null);
      if (session?.user) {
        console.log('App: Fetching user profile for user:', session.user.id);
        fetchUserProfile(session.user.id);
      } else {
        console.log('App: No user session, setting loading to false');
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      console.log('App: Auth state changed:', _event, session ? 'User present' : 'No user');
      setUser(session?.user ?? null);
      if (session?.user) {
        await fetchUserProfile(session.user.id);
      } else {
        setIsProvider(false);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      console.log('App: Starting profile fetch for user:', userId);
      setProfileLoading(true);
      
      const { data: profile, error } = await supabase
        .from('app_e3a0cf4375_user_profiles')
        .select('is_service_provider')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('App: Error fetching user profile:', error);
        // If profile doesn't exist, assume customer
        setIsProvider(false);
      } else {
        console.log('App: Profile fetched successfully:', profile);
        setIsProvider(profile?.is_service_provider || false);
      }
    } catch (error) {
      console.error('App: Unexpected error fetching user profile:', error);
      setIsProvider(false);
    } finally {
      console.log('App: Profile loading complete, setting loading states to false');
      setProfileLoading(false);
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setIsProvider(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Show loading spinner while checking auth and profile
  if (loading || profileLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-700 font-medium">
            {loading ? 'Loading...' : 'Setting up your dashboard...'}
          </p>
        </div>
      </div>
    );
  }

  // Show auth page if user is not authenticated
  if (!user) {
    return <AuthPage />;
  }

  // Show appropriate dashboard based on user role
  if (isProvider) {
    return (
      <ProviderDashboard 
        user={user} 
        onSignOut={handleSignOut}
        onRoleChange={() => fetchUserProfile(user.id)}
      />
    );
  } else {
    return (
      <CustomerDashboard 
        user={user} 
        onSignOut={handleSignOut}
        onBecomeProvider={() => fetchUserProfile(user.id)}
      />
    );
  }
}

export default App;