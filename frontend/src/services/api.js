import axios from 'axios';

// Dynamically check localStorage for API URL overrides (useful for custom ports, e.g., XAMPP on port 8080 or PHP built-in server)
const DEFAULT_URL = 'http://localhost/QR/backend';
const API_BASE_URL = localStorage.getItem('API_BASE_URL') || DEFAULT_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically attach authorization details if needed
api.interceptors.request.use(
  (config) => {
    // If we use token auth, we can attach it here
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.nic) {
      config.headers['Authorization'] = `Bearer ${user.nic}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Helper function to update the API base URL dynamically
export const updateApiBaseUrl = (newUrl) => {
  localStorage.setItem('API_BASE_URL', newUrl);
  window.location.reload();
};

export const getApiBaseUrl = () => {
  return API_BASE_URL;
};

export default api;
