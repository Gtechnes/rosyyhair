// src/services/contactAPI.js - Centralized Contact API Service
import axios from "axios";
import { serverUrl } from "../config";

const ContactAPI = {
  // User/Client API methods
  createContact: async (contactData, token) => {
    const response = await axios.post(
      `${serverUrl}/api/contact`,
      contactData,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  getUserContacts: async (token, params = {}) => {
    const response = await axios.get(
      `${serverUrl}/api/contact/my-contacts`,
      {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
        }
      }
    );
    return response.data;
  },

  // Admin API methods
  getAllContacts: async (token, params = {}) => {
    const response = await axios.get(
      `${serverUrl}/api/contact/admin/all`,
      {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          status: params.status,
          search: params.search,
        }
      }
    );
    return response.data;
  },

  getContactById: async (contactId, token) => {
    const response = await axios.get(
      `${serverUrl}/api/contact/admin/${contactId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  updateContactStatus: async (contactId, statusData, token) => {
    const response = await axios.put(
      `${serverUrl}/api/contact/admin/${contactId}/status`,
      statusData,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  deleteContact: async (contactId, token) => {
    const response = await axios.delete(
      `${serverUrl}/api/contact/admin/${contactId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  },

  bulkDeleteContacts: async (contactIds, token) => {
    const deletePromises = contactIds.map(id =>
      axios.delete(`${serverUrl}/api/contact/admin/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    );
    return Promise.all(deletePromises);
  },

  // Analytics methods (if needed)
  getContactAnalytics: async (token, params = {}) => {
    // This would be a custom endpoint for analytics
    const response = await axios.get(
      `${serverUrl}/api/contact/admin/analytics`,
      {
        headers: { Authorization: `Bearer ${token}` },
        params
      }
    );
    return response.data;
  }
};

export default ContactAPI;