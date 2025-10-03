// Api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Keep as is for consistency
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // For CORS with credentials
});

// Interceptor to add Authorization header with JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;