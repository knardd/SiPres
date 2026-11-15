import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor untuk menyisipkan JWT token ke setiap request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sipres_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor untuk menangani error response (misal 401 unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Jika token expired / invalid di request selain login, bersihkan session
      if (!error.config.url.includes('/auth/login')) {
        localStorage.removeItem('sipres_token');
        localStorage.removeItem('sipres_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
