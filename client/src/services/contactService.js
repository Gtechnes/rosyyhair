import axios from 'axios';
import { serverUrl } from '../../config';

const API = axios.create({
  baseURL: serverUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const createContactMessage = async (data) => {
  try {
    const response = await API.post('/api/contact', data);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to send message' };
  }
};

export const getUserMessages = async (page = 1, limit = 10) => {
  try {
    const response = await API.get(`/api/contact/my-contacts?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch messages' };
  }
};
