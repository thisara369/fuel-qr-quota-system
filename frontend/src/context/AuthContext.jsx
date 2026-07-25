import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (nic, password) => {
    try {
      const response = await api.post('/api/auth/login.php', { nic, password });
      const userData = response.data.user;
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      return { success: true };
    } catch (error) {
      console.error("Login error details:", error);
      const message = error.response?.data?.error || "Login failed. Please check your credentials.";
      return { success: false, error: message };
    }
  };

  const register = async (name, nic, mobile, password) => {
    try {
      await api.post('/api/auth/register.php', { name, nic, mobile, password });
      return { success: true };
    } catch (error) {
      console.error("Registration error details:", error);
      const message = error.response?.data?.error || "Registration failed. Please try again.";
      return { success: false, error: message };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const isAdmin = () => user?.role === 'admin';
  const isPumper = () => user?.role === 'pumper';
  const isUser = () => user?.role === 'user';

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, isPumper, isUser }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
