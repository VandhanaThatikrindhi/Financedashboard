import axios from 'axios';
import { toast } from 'react-toastify';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor --- attach JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor --- handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    } else if (status === 403) {
      toast.error('Access denied. Insufficient permissions.');
    } else if (status === 409) {
      toast.error(data?.message || 'Resource conflict.');
    }

    return Promise.reject(error);
  }
);

// ========== Auth ==========
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

// ========== Users ==========
export const userAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  updateRole: (id, role) => api.put(`/users/${id}/role?role=${role}`),
  updateStatus: (id, active) => api.put(`/users/${id}/status?active=${active}`),
};

// ========== Transactions ==========
export const transactionAPI = {
  getAll: (params) => api.get('/transactions', { params }),
  getById: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
};

// ========== Dashboard ==========
export const dashboardAPI = {
  getSummary: () => api.get('/dashboard/summary'),
  getCategoryTotals: () => api.get('/dashboard/category-totals'),
  getRecent: () => api.get('/dashboard/recent'),
  getTrends: () => api.get('/dashboard/trends'),
};

export default api;
