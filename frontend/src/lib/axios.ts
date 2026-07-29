import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

const productionApiUrl = 'https://souq-aldhab-api.onrender.com';
const configuredApiUrl = import.meta.env.VITE_API_URL || '';
const isLocalApiUrl = configuredApiUrl.includes('localhost') || configuredApiUrl.includes('127.0.0.1');
const apiBaseUrl = import.meta.env.PROD && isLocalApiUrl
  ? productionApiUrl
  : configuredApiUrl || (import.meta.env.PROD ? productionApiUrl : '');

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
