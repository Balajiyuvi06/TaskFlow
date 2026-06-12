import axios from 'axios';

// All requests go through the proxy defined in package.json
// In production, set REACT_APP_API_URL in your .env

const BASE = process.env.REACT_APP_API_URL || '';

// ─── Auth ───────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (email, password) =>
    axios.post(`${BASE}/api/auth/login`, { email, password }),

  register: (name, email, password) =>
    axios.post(`${BASE}/api/auth/register`, { name, email, password }),
};

// ─── Tasks ──────────────────────────────────────────────────────────────────
export const taskAPI = {
  getAll: () =>
    axios.get(`${BASE}/api/tasks`),

  create: (data) =>
    axios.post(`${BASE}/api/tasks`, data),

  update: (id, data) =>
    axios.put(`${BASE}/api/tasks/${id}`, data),

  delete: (id) =>
    axios.delete(`${BASE}/api/tasks/${id}`),
};
