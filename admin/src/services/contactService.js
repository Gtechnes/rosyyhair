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

export const getAllContacts = async (page = 1, limit = 10, status = '', search = '') => {
  try {
    const response = await API.get(`/api/contact/admin/all?page=${page}&limit=${limit}&status=${status}&search=${search}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch contacts' };
  }
};

export const getContactById = async (id) => {
  try {
    const response = await API.get(`/api/contact/admin/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch contact details' };
  }
};

export const updateContactStatus = async (id, status, adminNotes = '') => {
  try {
    const response = await API.put(`/api/contact/admin/${id}/status`, { status, adminNotes });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to update status' };
  }
};

export const deleteContact = async (id) => {
  try {
    const response = await API.delete(`/api/contact/admin/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to delete contact' };
  }
};

export const bulkDeleteContacts = async (ids) => {
  try {
    const response = await API.post(`/api/contact/admin/bulk-delete`, { ids });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to delete contacts' };
  }
};
