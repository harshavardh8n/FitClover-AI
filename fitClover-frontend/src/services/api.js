import axios from 'axios';

const API_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const userId = localStorage.getItem('userId');
  const token = localStorage.getItem('token');

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  if (userId) {
    config.headers['X-User-ID'] = userId;
  }

  return config;
});

export const getActivities = () => api.get('/activities');
export const addActivity = (activity) => api.post('/activities', activity);
export const getActivityById = (id) => api.get(`/activities/${id}`);
export const getActivityDetail = (id) =>
  api.get(`/recommendations/activity/${id}`, {
    validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
  });
