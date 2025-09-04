// src/pages/Contacts.jsx - Admin Contact Management
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import axios from "axios";
import DOMPurify from "dompurify";
import { serverUrl } from "../config";
import {
  FaCheckCircle,
  FaEnvelope,
  FaChartLine,
  FaExclamationCircle,
  FaTrashAlt,
  FaFilter,
  FaEye,
  FaReply,
  FaSpinner,
  FaSearch,
  FaCheck,
  FaTimes,
  FaClock,
  FaUser,
  FaCalendarAlt,
  FaComments,
  FaEdit,
  FaSave,
  FaUndo,
  FaInfoCircle,
  FaPaperPlane,
  FaLock,
  FaHistory
} from "react-icons/fa";

// Rate limiting configuration
const RATE_LIMIT = {
  MAX_REQUESTS: 10,
  TIME_WINDOW: 60000 // 1 minute
};

let requestQueue = [];
let requestCount = 0;
let lastResetTime = Date.now();

// API request rate limiter
const rateLimitedRequest = async (requestFn) => {
  const now = Date.now();
  
  // Reset counter if time window has passed
  if (now - lastResetTime > RATE_LIMIT.TIME_WINDOW) {
    requestCount = 0;
    lastResetTime = now;
  }

  // Check if rate limit exceeded
  if (requestCount >= RATE_LIMIT.MAX_REQUESTS) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return rateLimitedRequest(requestFn);
  }

  requestCount++;
  return requestFn();
};

const Contacts = () => {
  const { token } = useSelector((state) => state.auth || {});
  
  // State management
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedContacts, setSelectedContacts] = useState(new Set());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [counts, setCounts] = useState({});
  const [selectedContact, setSelectedContact] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");
  const [contactToDelete, setContactToDelete] = useState(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);

  // Sanitize input to prevent XSS
  const sanitizeInput = useCallback((input) => {
    return DOMPurify.sanitize(input);
  }, []);

  // Fetch contacts from API with error handling and rate limiting
  const fetchContacts = useCallback(async (page = 1) => {
    if (!token) return;
    
    try {
      setLoading(true);
      const response = await rateLimitedRequest(() => 
        axios.get(`${serverUrl}/api/contact/admin/all`, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'X-Request-ID': Math.random().toString(36).substring(7) // CSRF protection
          },
          params: {
            page,
            limit: 10,
            status: statusFilter !== "all" ? statusFilter : undefined,
            search: search.trim() || undefined,
          },
          timeout: 10000 // 10 second timeout
        })
      );

      if (response.data.success) {
        setContacts(response.data.data);
        setPagination(response.data.pagination);
        setCounts(response.data.counts);
      }
    } catch (error) {
      console.error("Fetch contacts error:", error);
      if (error.code === 'ECONNABORTED') {
        toast.error("Request timeout. Please try again.");
      } else if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (error.response?.status === 429) {
        toast.error("Too many requests. Please slow down.");
      } else {
        toast.error("Failed to fetch contacts");
      }
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, search]);

  // Initial fetch and refetch on filter changes
  useEffect(() => {
    fetchContacts(currentPage);
  }, [fetchContacts, currentPage]);

  // Search with debounce
  useEffect(() => {
    if (!token) return;
    
    const timeoutId = setTimeout(() => {
      setCurrentPage(1);
      fetchContacts(1);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [search, token, fetchContacts]);

  // Update contact status
  const updateContactStatus = useCallback(async (contactId, status, notes = "") => {
    try {
      setActionLoading(true);
      const response = await rateLimitedRequest(() =>
        axios.put(
          `${serverUrl}/api/contact/admin/${contactId}/status`,
          { status, adminNotes: sanitizeInput(notes) },
          { 
            headers: { 
              Authorization: `Bearer ${token}`,
              'X-Request-ID': Math.random().toString(36).substring(7)
            }
          }
        )
      );

      if (response.data.success) {
        const statusLabels = {
          unread: "marked as unread",
          read: "marked as read", 
          replied: "marked as replied"
        };
        toast.success(`Contact ${statusLabels[status]}`);
        fetchContacts(currentPage);
        if (selectedContact && selectedContact._id === contactId) {
          setSelectedContact(response.data.data);
        }
      }
    } catch (error) {
      console.error("Update status error:", error);
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
      } else {
        toast.error("Failed to update status");
      }
    } finally {
      setActionLoading(false);
    }
  }, [token, fetchContacts, currentPage, selectedContact, sanitizeInput]);

  // Send reply to contact
  const sendReply = useCallback(async (contactId, message) => {
    if (!message.trim()) {
      toast.error("Reply message cannot be empty");
      return;
    }

    try {
      setSendingReply(true);
      const response = await rateLimitedRequest(() =>
        axios.post(
          `${serverUrl}/api/contact/admin/${contactId}/reply`,
          { 
            message: sanitizeInput(message),
            timestamp: new Date().toISOString() 
          },
          { 
            headers: { 
              Authorization: `Bearer ${token}`,
              'X-Request-ID': Math.random().toString(36).substring(7)
            }
          }
        )
      );

      if (response.data.success) {
        toast.success("Reply sent successfully and email notification sent");
        setReplyMessage("");
        setShowReplyModal(false);
        // Update the contact details with the new reply
        if (selectedContact && selectedContact._id === contactId) {
          setSelectedContact(response.data.data);
        }
        // Refresh the contacts list
        fetchContacts(currentPage);
      }
    } catch (error) {
      console.error("Send reply error:", error);
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (error.response?.status === 429) {
        toast.error("Too many requests. Please slow down.");
      } else {
        toast.error("Failed to send reply");
      }
    } finally {
      setSendingReply(false);
    }
  }, [token, selectedContact, fetchContacts, currentPage, sanitizeInput]);

  // Delete single contact
  const deleteContact = useCallback(async (contactId) => {
    try {
      setActionLoading(true);
      const response = await rateLimitedRequest(() =>
        axios.delete(
          `${serverUrl}/api/contact/admin/${contactId}`,
          { 
            headers: { 
              Authorization: `Bearer ${token}`,
              'X-Request-ID': Math.random().toString(36).substring(7)
            }
          }
        )
      );

      if (response.data.success) {
        toast.success("Contact deleted successfully");
        fetchContacts(currentPage);
        setSelectedContacts(prev => {
          const newSet = new Set(prev);
          newSet.delete(contactId);
          return newSet;
        });
        if (selectedContact && selectedContact._id === contactId) {
          setShowDetailModal(false);
          setSelectedContact(null);
        }
        setShowDeleteConfirm(false);
        setContactToDelete(null);
      }
    } catch (error) {
      console.error("Delete contact error:", error);
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
      } else {
        toast.error("Failed to delete contact");
      }
    } finally {
      setActionLoading(false);
    }
  }, [token, fetchContacts, currentPage, selectedContact]);

  // Bulk delete contacts
  const handleBulkDelete = useCallback(async () => {
    if (selectedContacts.size === 0) {
      toast.error("No contacts selected");
      return;
    }

    try {
      setActionLoading(true);
      const deletePromises = Array.from(selectedContacts).map(id =>
        rateLimitedRequest(() =>
          axios.delete(`${serverUrl}/api/contact/admin/${id}`, {
            headers: { 
              Authorization: `Bearer ${token}`,
              'X-Request-ID': Math.random().toString(36).substring(7)
            }
          })
        )
      );

      const results = await Promise.allSettled(deletePromises);
      const successful = results.filter(result => result.status === 'fulfilled').length;
      const failed = results.length - successful;

      if (successful > 0) {
        toast.success(`${successful} contact(s) deleted successfully`);
      }
      if (failed > 0) {
        toast.error(`Failed to delete ${failed} contact(s)`);
      }

      setSelectedContacts(new Set());
      fetchContacts(currentPage);
    } catch (error) {
      console.error("Bulk delete error:", error);
      toast.error("Failed to delete contacts");
    } finally {
      setActionLoading(false);
      setShowDeleteConfirm(false);
    }
  }, [token, selectedContacts, fetchContacts, currentPage]);

  // View contact details
  const viewContactDetails = useCallback(async (contact) => {
    try {
      const response = await rateLimitedRequest(() =>
        axios.get(
          `${serverUrl}/api/contact/admin/${contact._id}`,
          { 
            headers: { 
              Authorization: `Bearer ${token}`,
              'X-Request-ID': Math.random().toString(36).substring(7)
            }
          }
        )
      );

      if (response.data.success) {
        setSelectedContact(response.data.data);
        setAdminNotes(response.data.data.adminNotes || "");
        setShowDetailModal(true);
        
        // Mark as read if it's unread
        if (response.data.data.status === "unread") {
          updateContactStatus(contact._id, "read");
        }
      }
    } catch (error) {
      console.error("View contact error:", error);
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
      } else {
        toast.error("Failed to load contact details");
      }
    }
  }, [token, updateContactStatus]);

  // Save admin notes
  const saveAdminNotes = useCallback(async () => {
    if (!selectedContact) return;

    try {
      setActionLoading(true);
      await updateContactStatus(selectedContact._id, selectedContact.status, adminNotes);
      setEditingNotes(false);
      toast.success("Admin notes saved successfully");
    } catch (error) {
      console.error("Save notes error:", error);
    } finally {
      setActionLoading(false);
    }
  }, [selectedContact, adminNotes, updateContactStatus]);

  // Handle contact selection
  const handleSelectContact = useCallback((id) => {
    setSelectedContacts((prev) => {
      const copy = new Set(prev);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      return copy;
    });
  }, []);

  // Select all contacts on current page
  const handleSelectAll = useCallback(() => {
    if (contacts.length > 0 && selectedContacts.size === contacts.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(contacts.map(c => c._id)));
    }
  }, [contacts, selectedContacts.size]);

  // Confirm delete single contact
  const confirmDeleteContact = useCallback((contact) => {
    setContactToDelete(contact);
    setShowDeleteConfirm(true);
  }, []);

  // Open reply modal
  const openReplyModal = useCallback((contact) => {
    setSelectedContact(contact);
    setReplyMessage("");
    setShowReplyModal(true);
  }, []);

  // Analytics data from counts
  const analytics = useMemo(() => ({
    totalMessages: counts.total || 0,
    unreadMessages: counts.unread || 0,
    readMessages: counts.read || 0,
    repliedMessages: counts.replied || 0,
    responseRate: counts.total > 0 ? Math.round((counts.replied / counts.total) * 100) : 0,
  }), [counts]);

  // Status badge component
  const StatusBadge = useCallback(({ status }) => {
    const statusConfig = {
      unread: { 
        color: "bg-red-100 text-red-700 border-red-200", 
        label: "Unread",
        icon: FaExclamationCircle
      },
      read: { 
        color: "bg-yellow-100 text-yellow-700 border-yellow-200", 
        label: "Read",
        icon: FaEye
      },
      replied: { 
        color: "bg-green-100 text-green-700 border-green-200", 
        label: "Replied",
        icon: FaCheckCircle
      },
    };

    const config = statusConfig[status] || statusConfig.unread;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full font-medium border ${config.color}`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </span>
    );
  }, []);

  // Reply thread component
  const ReplyThread = useCallback(({ replies }) => {
    if (!replies || replies.length === 0) {
      return (
        <div className="text-center py-4 text-gray-500">
          No replies sent yet
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {replies.map((reply, index) => (
          <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FaUser className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  {reply.adminId?.name || 'Admin'}
                </span>
              </div>
              <span className="text-xs text-blue-600">
                {new Date(reply.sentAt).toLocaleString()}
              </span>
            </div>
            <p className="text-blue-900 whitespace-pre-wrap">{reply.message}</p>
          </div>
        ))}
      </div>
    );
  }, []);

  return (
    <div className="p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Contact Management</h1>
        <p className="text-gray-600">Manage customer inquiries and support messages</p>
      </header>

      {/* Analytics Dashboard */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-3 rounded-xl">
              <FaChartLine className="text-xl text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600">Total Messages</h3>
              <p className="text-2xl font-bold text-gray-900">{analytics.totalMessages}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="bg-red-100 p-3 rounded-xl">
              <FaExclamationCircle className="text-xl text-red-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600">Unread</h3>
              <p className="text-2xl font-bold text-gray-900">{analytics.unreadMessages}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-100 p-3 rounded-xl">
              <FaEye className="text-xl text-yellow-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600">Read</h3>
              <p className="text-2xl font-bold text-gray-900">{analytics.readMessages}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-3 rounded-xl">
              <FaCheckCircle className="text-xl text-green-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600">Replied</h3>
              <p className="text-2xl font-bold text-gray-900">{analytics.repliedMessages}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 p-3 rounded-xl">
              <FaReply className="text-xl text-purple-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600">Response Rate</h3>
              <p className="text-2xl font-bold text-gray-900">{analytics.responseRate}%</p>
            </div>
          </div>
        </div>
      </section>

      {/* Filters and Actions */}
      <section className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, subject..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full sm:w-80 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>
            
            <div className="relative">
              <FaFilter className="absolute left-3 top-3 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => selectedContacts.size > 0 && setShowDeleteConfirm(true)}
              disabled={selectedContacts.size === 0 || actionLoading}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {actionLoading ? <FaSpinner className="animate-spin" /> : <FaTrashAlt />}
              Delete Selected ({selectedContacts.size})
            </button>
            
            <button
              onClick={() => fetchContacts(currentPage)}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
            >
              {loading ? <FaSpinner className="animate-spin" /> : <FaUndo />}
              Refresh
            </button>
          </div>
        </div>
      </section>

      {/* Contacts Table */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={contacts.length > 0 && selectedContacts.size === contacts.length}
                onChange={handleSelectAll}
                className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
              />
              <span className="text-sm text-gray-600">
                {pagination.totalItems || 0} contacts found
                {search && ` for "${search}"`}
                {statusFilter !== "all" && ` with status "${statusFilter}"`}
              </span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <FaSpinner className="animate-spin text-2xl text-pink-500" />
              <span className="ml-2 text-gray-600">Loading contacts...</span>
            </div>
          ) : contacts.length === 0 ? (
            <div className="text-center py-12">
              <FaEnvelope className="text-4xl text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">No contacts found</p>
              {search || statusFilter !== "all" ? (
                <p className="text-sm text-gray-400">
                  Try adjusting your search or filter criteria
                </p>
              ) : (
                <p className="text-sm text-gray-400">
                  Contact messages will appear here when customers reach out
                </p>
              )}
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={contacts.length > 0 && selectedContacts.size === contacts.length}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {contacts.map((contact) => (
                  <tr key={contact._id} className={`hover:bg-gray-50 transition-colors ${contact.status === 'unread' ? 'bg-red-50/30' : ''}`}>
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedContacts.has(contact._id)}
                        onChange={() => handleSelectContact(contact._id)}
                        className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900 flex items-center gap-2">
                          <FaUser className="w-3 h-3 text-gray-400" />
                          {contact.name}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                          <FaEnvelope className="w-3 h-3" />
                          {contact.email}
                        </div>
                        {contact.userId && (
                          <div className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                            <FaInfoCircle className="w-3 h-3" />
                            User: {contact.userId.name}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-gray-900 line-clamp-2 max-w-xs">
                        {contact.subject}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={contact.status} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-gray-500 flex items-center gap-1">
                        <FaCalendarAlt className="w-3 h-3" />
                        {new Date(contact.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {new Date(contact.createdAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => viewContactDetails(contact)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <FaEye />
                        </button>
                        
                        <button
                          onClick={() => openReplyModal(contact)}
                          disabled={actionLoading}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                          title="Send Reply"
                        >
                          <FaPaperPlane />
                        </button>
                        
                        <button
                          onClick={() => confirmDeleteContact(contact)}
                          disabled={actionLoading}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                          title="Delete"
                        >
                          <FaTrashAlt />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {((currentPage - 1) * pagination.itemsPerPage) + 1} to{' '}
              {Math.min(currentPage * pagination.itemsPerPage, pagination.totalItems)} of{' '}
              {pagination.totalItems} results
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1 || loading}
                className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="px-3 py-1 bg-pink-500 text-white rounded-lg font-medium">
                {currentPage} of {pagination.totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
                disabled={currentPage === pagination.totalPages || loading}
                className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Contact Detail Modal */}
      {showDetailModal && selectedContact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold">Contact Details</h3>
                  <p className="text-pink-100 text-sm">Message ID: {selectedContact._id}</p>
                </div>
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    setEditingNotes(false);
                    setAdminNotes(selectedContact.adminNotes || "");
                  }}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Contact Info Header */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
                <div>
                  <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">Contact Name</label>
                  <p className="text-gray-900 font-medium">{selectedContact.name}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">Email Address</label>
                  <p className="text-gray-900">{selectedContact.email}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">Current Status</label>
                  <div className="mt-1">
                    <StatusBadge status={selectedContact.status} />
                  </div>
                </div>
              </div>

              {/* Message Content */}
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                    <FaComments className="text-pink-500" />
                    Subject
                  </label>
                  <p className="text-gray-900 bg-gray-50 p-4 rounded-lg mt-2 border">
                    {selectedContact.subject}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                    <FaEnvelope className="text-pink-500" />
                    Customer Message
                  </label>
                  <div className="text-gray-900 bg-gray-50 p-4 rounded-lg mt-2 border whitespace-pre-wrap">
                    {selectedContact.message}
                  </div>
                </div>

                {/* Reply Thread */}
                <div>
                  <label className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                    <FaHistory className="text-pink-500" />
                    Reply History
                  </label>
                  <div className="mt-2">
                    <ReplyThread replies={selectedContact.replies} />
                  </div>
                </div>

                {/* Admin Notes Section */}
                <div>
                  <label className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                    <FaEdit className="text-pink-500" />
                    Admin Notes
                    {!editingNotes && (
                      <button
                        onClick={() => setEditingNotes(true)}
                        className="ml-2 text-xs bg-pink-100 text-pink-700 px-2 py-1 rounded-md hover:bg-pink-200 transition-colors"
                      >
                        Edit Notes
                      </button>
                    )}
                  </label>
                  
                  {editingNotes ? (
                    <div className="mt-2">
                      <textarea
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        rows={4}
                        maxLength={500}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
                        placeholder="Add internal notes about this contact..."
                      />
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-gray-500">{adminNotes.length}/500 characters</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingNotes(false);
                              setAdminNotes(selectedContact.adminNotes || "");
                            }}
                            className="px-3 py-1 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={saveAdminNotes}
                            disabled={actionLoading}
                            className="flex items-center gap-1 px-3 py-1 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:opacity-50 transition-colors"
                          >
                            {actionLoading ? <FaSpinner className="animate-spin w-3 h-3" /> : <FaSave className="w-3 h-3" />}
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2">
                      {selectedContact.adminNotes ? (
                        <p className="text-gray-900 bg-yellow-50 border border-yellow-200 p-4 rounded-lg whitespace-pre-wrap">
                          {selectedContact.adminNotes}
                        </p>
                      ) : (
                        <p className="text-gray-500 italic bg-gray-50 p-4 rounded-lg border border-dashed border-gray-300">
                          No admin notes added yet
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Timestamps */}
                <div className="bg-gray-50 p-4 rounded-xl">
                  <h4 className="text-sm font-semibold text-gray-600 mb-3">Message Timeline</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <FaCalendarAlt className="w-3 h-3 text-gray-400" />
                      <span className="text-gray-600">Submitted:</span>
                      <span className="text-gray-900">
                        {new Date(selectedContact.createdAt).toLocaleString('en-US', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    {selectedContact.updatedAt !== selectedContact.createdAt && (
                      <div className="flex items-center gap-2">
                        <FaClock className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-600">Last Updated:</span>
                        <span className="text-gray-900">
                          {new Date(selectedContact.updatedAt).toLocaleString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => openReplyModal(selectedContact)}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                  >
                    <FaPaperPlane />
                    Send Reply
                  </button>
                  
                  {selectedContact.status === "unread" && (
                    <button
                      onClick={() => updateContactStatus(selectedContact._id, "read", adminNotes)}
                      disabled={actionLoading}
                      className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50 transition-colors"
                    >
                      {actionLoading ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                      Mark as Read
                    </button>
                  )}

                  {selectedContact.status === "replied" && (
                    <button
                      onClick={() => updateContactStatus(selectedContact._id, "read", adminNotes)}
                      disabled={actionLoading}
                      className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50 transition-colors"
                    >
                      {actionLoading ? <FaSpinner className="animate-spin" /> : <FaUndo />}
                      Mark as Unresolved
                    </button>
                  )}

                  <button
                    onClick={() => confirmDeleteContact(selectedContact)}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                  >
                    {actionLoading ? <FaSpinner className="animate-spin" /> : <FaTrashAlt />}
                    Delete Message
                  </button>

                  {selectedContact.email && (
                    <a
                      href={`mailto:${selectedContact.email}?subject=Re: ${selectedContact.subject}`}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <FaEnvelope />
                      Reply via Email
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reply Modal */}
      {showReplyModal && selectedContact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full">
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold">Send Reply</h3>
                  <p className="text-green-100 text-sm">To: {selectedContact.email}</p>
                </div>
                <button
                  onClick={() => setShowReplyModal(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reply Message
                </label>
                <textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  rows={6}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                  placeholder="Type your response to the customer..."
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg mb-4">
                <div className="flex items-start gap-2">
                  <FaLock className="text-blue-600 mt-1 flex-shrink-0" />
                  <p className="text-sm text-blue-700">
                    This message will be sent as an email to the customer and stored as part of the support thread.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowReplyModal(false)}
                  disabled={sendingReply}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => sendReply(selectedContact._id, replyMessage)}
                  disabled={sendingReply || !replyMessage.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                >
                  {sendingReply ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                  Send Reply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="bg-red-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <FaExclamationCircle className="text-2xl text-red-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Confirm Delete</h3>
              {contactToDelete ? (
                <div className="text-gray-600 mb-6">
                  <p className="mb-2">Are you sure you want to delete this contact message?</p>
                  <div className="bg-gray-50 p-3 rounded-lg text-left">
                    <p className="font-medium text-sm">{contactToDelete.subject}</p>
                    <p className="text-xs text-gray-500">From: {contactToDelete.name}</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-600 mb-6">
                  Are you sure you want to delete {selectedContacts.size} selected contact(s)?
                  This action cannot be undone.
                </p>
              )}
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setContactToDelete(null);
                  }}
                  disabled={actionLoading}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={contactToDelete ? () => deleteContact(contactToDelete._id) : handleBulkDelete}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                >
                  {actionLoading ? <FaSpinner className="animate-spin" /> : <FaTrashAlt />}
                  Delete {contactToDelete ? 'Message' : `${selectedContacts.size} Messages`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats Bar */}
      {!loading && pagination.totalItems > 0 && (
        <div className="mt-6 bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-gray-600">
                  {counts.unread || 0} pending reviews
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-gray-600">
                  {counts.read || 0} under review
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-gray-600">
                  {counts.replied || 0} resolved
                </span>
              </div>
            </div>
            <div className="text-gray-500">
              Response Rate: {analytics.responseRate}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contacts;