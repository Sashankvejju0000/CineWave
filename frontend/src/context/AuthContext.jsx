import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if session exists on load
  useEffect(() => {
    async function restoreSession() {
      try {
        const res = await authService.getProfile();
        if (res && res.user) {
          setUser(res.user);
        }
      } catch (err) {
        console.warn('No active session found on restore check.');
      } finally {
        setLoading(false);
      }
    }
    restoreSession();
  }, []);

  // Periodic token refresh cycle (optional, to keep session fresh)
  useEffect(() => {
    if (!user) return;

    // Refresh token every 15 minutes
    const interval = setInterval(async () => {
      try {
        await authService.refreshToken();
        console.log('Silent token refresh success.');
      } catch (err) {
        console.error('Silent token refresh failed:', err);
      }
    }, 15 * 60 * 1000);

    return () => clearInterval(interval);
  }, [user]);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.login(email, password);
      if (res.error) {
        setError(res.error);
        return { success: false, error: res.error };
      }
      setUser(res.user);
      return { success: true, user: res.user };
    } catch (err) {
      const errorMsg = err.message || 'An error occurred during login.';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Signup handler
  const signup = async ({ email, password, full_name, username, role }) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.signup({ email, password, full_name, username, role });
      if (res.error) {
        setError(res.error);
        return { success: false, error: res.error };
      }
      return { success: true, message: res.message, verificationToken: res.development_verification_token };
    } catch (err) {
      const errorMsg = err.message || 'An error occurred during signup.';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Logout handler
  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      setLoading(false);
    }
  };

  // Update profile details locally (syncs layout components immediately)
  const updateLocalUser = (updatedData) => {
    setUser(prev => {
      if (!prev) return null;
      return { ...prev, ...updatedData };
    });
  };

  const value = {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    updateLocalUser,
    setError
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
