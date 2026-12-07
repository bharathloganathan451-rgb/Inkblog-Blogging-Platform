import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getStoredToken() {
  return localStorage.getItem('inkblog_token') || sessionStorage.getItem('inkblog_token');
}

export function setStoredToken(token, rememberMe = true) {
  localStorage.removeItem('inkblog_token');
  sessionStorage.removeItem('inkblog_token');
  if (!token) return;
  if (rememberMe) {
    localStorage.setItem('inkblog_token', token);
  } else {
    sessionStorage.setItem('inkblog_token', token);
  }
}

export function clearStoredToken() {
  localStorage.removeItem('inkblog_token');
  sessionStorage.removeItem('inkblog_token');
}

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
