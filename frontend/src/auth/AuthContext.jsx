import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  async function loadProfile() {
    const res = await api.get('/profile/');
    return res.data;
  }

  useEffect(() => {
    let mounted = true;
    let retryCount = 0;
    const MAX_RETRIES = 2;

    async function init() {
      try {
        retryCount++;
        console.log(`Auth init attempt ${retryCount}/${MAX_RETRIES}`);

        const profile = await loadProfile();
        if (mounted) {
          console.log('✅ Profile loaded successfully');
          setUser(profile);
        }
      } catch (profileError) {
        console.log('❌ Profile failed, trying refresh...');

        if (retryCount <= MAX_RETRIES) {
          try {
            await api.post('/token/refresh/', {}, { withCredentials: true });
            console.log('✅ Token refreshed, loading profile...');

            const profile = await loadProfile();
            if (mounted) {
              console.log('✅ Profile loaded after refresh');
              setUser(profile);
            }
          } catch (refreshError) {
            console.log('❌ Refresh failed, user logged out');
            if (mounted) setUser(null);
          }
        } else {
          console.log('❌ Max retries reached, giving up');
          if (mounted) setUser(null);
        }
      } finally {
        if (mounted) {
          setUser(prev => (prev && !prev.role ? null : prev));
          console.log('🏁 Auth loading complete');
          setAuthLoading(false);
        }
      }
    }

    if (authLoading) {
      init();
    }

    return () => {
      mounted = false;
      console.log('🧹 AuthContext cleanup');
    };
  }, []);

  async function login(email, password) {
    setAuthError(null);
    console.log('🔐 Login attempt...');

    try {
      await api.post('/token/', { email, password }, { withCredentials: true });
      console.log('✅ Login successful, loading profile...');

      const profile = await loadProfile();
      setUser(profile);
      console.log('✅ Profile loaded after login');
    } catch (error) {
      console.error('❌ Login failed', error);
      setAuthError('Invalid credentials or server error.');
      throw error;
    }
  }

  async function logout() {
    console.log('🚪 Logout...');
    try {
      await api.post('/logout/');
    } catch (e) {
      console.log('⚠️ Logout API call failed, continuing anyway');
    }
    setUser(null);
    console.log('✅ Logged out');
  }

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, authLoading, authError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}


