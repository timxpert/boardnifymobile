import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (id) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      setProfile(data);
      applyUserSettings(data);
    } catch (error) {
      console.error('Error fetching profile:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const applyUserSettings = (prof) => {
    if (prof?.theme) {
      document.documentElement.setAttribute('data-theme', prof.theme);
    }
    if (prof?.board_size) {
      document.documentElement.classList.remove('spacing-s', 'spacing-m', 'spacing-l');
      document.documentElement.classList.add(`spacing-${prof.board_size.toLowerCase()}`);
    }
  };

  const updateProfile = (updates) => {
    setProfile(prev => ({ ...prev, ...updates }));
    if (updates.theme || updates.board_size) {
      applyUserSettings({ ...profile, ...updates });
    }
  };

  const signOut = () => supabase.auth.signOut();

  const value = {
    user,
    profile,
    updateProfile,
    signOut,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
