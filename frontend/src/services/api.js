import axios from 'axios';

/**
 * api.js – Configured Axios instance.
 *
 * Request interceptor:
 *   Automatically attaches "Authorization: Bearer <token>" to every request.
 *   Reads the token from localStorage so we don't need to pass it manually.
 *
 * Response interceptor:
 *   On 401 (token expired / invalid) → clears localStorage and redirects to /login.
 */
const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ─── Request Interceptor ─────────────────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('devflow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid – force re-login
      localStorage.removeItem('devflow_token');
      localStorage.removeItem('devflow_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth Endpoints ──────────────────────────────────────────────────────────
export const authAPI = {
  register: (data)  => api.post('/auth/register', data),
  login:    (data)  => api.post('/auth/login', data),
};

// ─── Deployment Endpoints ────────────────────────────────────────────────────
export const deploymentAPI = {
  getAll:       ()           => api.get('/deployments'),
  getMy:        ()           => api.get('/deployments/my'),
  getById:      (id)         => api.get(`/deployments/${id}`),
  create:       (data)       => api.post('/deployments', data),
  update:       (id, data)   => api.put(`/deployments/${id}`, data),
  delete:       (id)         => api.delete(`/deployments/${id}`),
  review:       (id, data)   => api.post(`/deployments/${id}/review`, data),
  getAuditLogs: (id)         => api.get(`/deployments/${id}/audit-logs`),
};

// ─── Dashboard Endpoint ──────────────────────────────────────────────────────
export const dashboardAPI = {
  get: () => api.get('/dashboard'),
};

// ─── Notification Endpoints ──────────────────────────────────────────────────
export const notificationAPI = {
  getAll:        ()    => api.get('/notifications'),
  getUnreadCount:()    => api.get('/notifications/unread-count'),
  markAllRead:   ()    => api.put('/notifications/mark-all-read'),
  markRead:      (id)  => api.put(`/notifications/${id}/read`),
};

// ─── Admin Endpoints ─────────────────────────────────────────────────────────
export const adminAPI = {
  getAllAuditLogs: () => api.get('/admin/audit-logs'),
};

export default api;
