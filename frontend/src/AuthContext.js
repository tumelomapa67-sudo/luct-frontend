import React, { createContext, useState, useEffect } from 'react';
import api from './Api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async () => {
    try {
      console.log('Verifying token at: http://localhost:5000/api/auth/verify');
      const response = await api.get('/auth/verify'); // Now calls: http://localhost:5000/api/auth/verify
      console.log('Verified user:', response.data);
      setUser(response.data);
      setLoading(false);
      setError(null);
    } catch (error) {
      console.error('Verify error:', error.response?.data || error.message);
      localStorage.removeItem('token');
      setUser(null);
      setLoading(false);
      setError('Token verification failed');
    }
  };

  const login = async (email, password) => {
    try {
      console.log('Logging in at: http://localhost:5000/api/auth/login');
      const response = await api.post('/auth/login', { email, password }); // Now calls: http://localhost:5000/api/auth/login
      const { token, ...userData } = response.data;
      localStorage.setItem('token', token);
      console.log('Logged in user:', userData);
      setUser(userData);
      setError(null);
      return userData;
    } catch (error) {
      console.error('Login error:', error.response?.data || error.message);
      const errorMsg = error.response?.data?.error || 'Login failed';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
};