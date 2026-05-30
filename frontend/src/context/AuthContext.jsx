import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Recover session on startup
  useEffect(() => {
    const checkAuthSession = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          // Attempt profile retrieval
          const response = await api.get('/auth/me');
          setUser(response.data);
        } catch (error) {
          console.error("Session recovery failed, logging out", error);
          logout();
        }
      }
      setLoading(false);
    };

    checkAuthSession();
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, ...userData } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (error) {
      throw error.response?.data?.message || "Login failed. Please check your credentials.";
    }
  };

  // Register handler
  const register = async (studentId, fullName, email, password, role) => {
    try {
      const response = await api.post('/auth/register', {
        studentId: role === 'ADMIN' ? null : studentId,
        fullName,
        email,
        password,
        role
      });
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || "Registration failed. Please check input parameters.";
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // Refresh user data (useful for status approvals changes)
  const refreshUser = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data);
      return response.data;
    } catch (error) {
      logout();
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
