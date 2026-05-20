import { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    if (typeof window === 'undefined') return null;
    const savedUser = localStorage.getItem('authUser');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const initializeAuth = async () => {
    const storedTokens = localStorage.getItem('authTokens');
    const storedUser = localStorage.getItem('authUser');

    if (!storedTokens || !storedUser) {
      setLoading(false);
      return;
    }

    try {
      const tokens = JSON.parse(storedTokens);

      // Try refreshing access token
      const response = await api.post('/auth/token/refresh/', {
        refresh: tokens.refresh,
      });

      const newTokens = {
        ...tokens,
        access: response.data.access,
      };

      localStorage.setItem(
        'authTokens',
        JSON.stringify(newTokens)
      );

      setUser(JSON.parse(storedUser));

    } catch (error) {
      localStorage.removeItem('authTokens');
      localStorage.removeItem('authUser');
      setUser(null);
    }

    setLoading(false);
  };

  initializeAuth();
}, []);

  const login = async (credentials) => {
    try {
      const response = await api.post('/auth/login/', credentials);
      const { user, tokens } = response.data;
      
      setUser(user);
      localStorage.setItem('authUser', JSON.stringify(user));
      localStorage.setItem('authTokens', JSON.stringify(tokens));
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const register = async (userData) => {
    try {
      await api.post('/auth/register/', userData);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('authUser');
    localStorage.removeItem('authTokens');
  };

  const forgotPassword = async (email) => {
    try {
      await api.post('/auth/forgot-password/', { email });
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Error' };
    }
  };

  const resetPassword = async (token, password) => {
    try {
      await api.post(`/auth/reset-password/?token=${token}`, { password });
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Error' };
    }
  };

  const verifyEmail = async (token) => {
    try {
      await api.get(`/auth/verify-email/?token=${token}`);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Error' };
    }
  };

  const changePassword = async (passwords) => {
    try {
      await api.post('/auth/change-password/', passwords);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data || 'Error' };
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      logout, 
      register, 
      forgotPassword, 
      resetPassword, 
      verifyEmail,
      changePassword  
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
