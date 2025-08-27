// src/pages/Contacts.jsx - Admin Contact Management
import React, { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import axios from "axios";
import { serverUrl } from "../config";
import {
  FaCheckCircle,
  FaEnvelope,
  FaChartLine,
  FaUpload,
  FaTags,
  FaExclamationCircle,
  FaTrashAlt,
  FaPaperPlane,
  FaFilter,
  FaEye,
  FaReply,
  FaSpinner,
  FaSearch,
  FaCheck,
  FaTimes,
  FaExternalLinkAlt,
} from "react-icons/fa";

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

  // Fetch contacts from API
  const fetchContacts = async (page = 1) => {
    try {
      setLoading(true);
      const response = await axios.get(`${serverUrl}/api/contact/admin/all`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page,
          limit: 10,
          status: statusFilter !== "all" ? statusFilter : undefined,
          search: search.trim() || undefined,
        },
      });

      if (response.data.success) {
        setContacts(response.data.data);
        setPagination(response.data.pagination);
        setCounts(response.data.counts);
      }
    } catch (error) {
      console.error("Fetch contacts error:", error);
      toast.error("Failed to fetch contacts");
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch and refetch on filter changes
  useEffect(() => {
    fetchContacts(currentPage);
  }, [statusFilter, currentPage, token]);

  // Search with debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setCurrentPage(1);
      fetchContacts(1);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [search]);

  // Update contact status
  const updateContactStatus = async (contactId, status, adminNotes = "") => {
    try {
      setActionLoading(true);
      const response = await axios.put(
        `${serverUrl}/api/contact/admin/${contactId}/status`,
        { status, adminNotes },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success("Contact status updated");
        fetchContacts(currentPage);
        if (selectedContact && selectedContact._id === contactId) {
          setSelectedContact(response.data.data);
        }
      }
    } catch (error) {
      console.error("Update status error:", error);
      toast.error("Failed to update status");
    } finally {
      setActionLoading(false);
    }
  };

  // Delete single contact
  const deleteContact = async (contactId) => {
    try {
      setActionLoading(true);
      const response = await axios.delete(
        `${serverUrl}/api/contact/admin/${contactId}`,
        { headers: { Authorization: `Bearer ${token}` } }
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
      }
    } catch (error) {
      console.error("Delete contact error:", error);
      toast.error("Failed to delete contact");
    } finally {
      setActionLoading(false);
    }
  };

  // Bulk delete contacts
  const handleBulkDelete = async () => {
    if (selectedContacts.size === 0) {
      toast.error("No contacts selected");
      return;
    }

    try {
      setActionLoading(true);
      const deletePromises = Array.from(selectedContacts).map(id =>
        axios.delete(`${serverUrl}/api/contact/admin/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );

      await Promise.all(deletePromises);
      toast.success(`${selectedContacts.size} contact(s) deleted successfully`);
      setSelectedContacts(new Set());
      fetchContacts(currentPage);
    } catch (error) {
      console.error("Bulk delete error:", error);
      toast.error("Failed to delete some contacts");
    } finally {
      setActionLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  // View contact details
  const viewContactDetails = async (contact) => {
    try {
      const response = await axios.get(
        `${serverUrl}/api/contact/admin/${contact._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setSelectedContact(response.data.data);
        setShowDetailModal(true);
        
        // Mark as read if it's unread
        if (response.data.data.status === "unread") {
          updateContactStatus(contact._id, "read");
        }
      }
    } catch (error) {
      console.error("View contact error:", error);
      toast.error("Failed to load contact details");
    }
  };

  // Handle contact selection
  const handleSelectContact = (id) => {
    setSelectedContacts((prev) => {
      const copy = new Set(prev);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      return copy;
    });
  };

  // Select all contacts on current page
  const handleSelectAll = () => {
    if (selectedContacts.size === contacts.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(contacts.map(c => c._id)));
    }
  };

  // Analytics data from counts
  const analytics = useMemo(() => ({
    totalMessages: counts.total || 0,
    unreadMessages: counts.unread || 0,
    readMessages: counts.read || 0,
    repliedMessages: counts.replied || 0,
  }), [counts]);

  // Status badge component
  const StatusBadge = ({ status }) => {
    const statusConfig = {
      unread: { color: "bg-red-100 text-red-700", label: "Unread" },
      read: { color: "bg-yellow-100 text-yellow-700", label: "Read" },
      replied: { color: "bg-green-100 text-green-700", label: "Replied" },
    };

    const config = statusConfig[status] || statusConfig.unread;
    return (
      <span className={`px-2 py-1 text-xs rounded-full font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Contact Management</h1>
        <p className="text-gray-600">Manage customer inquiries and support messages</p>
      </header>

      {/* Analytics Dashboard */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <FaChartLine className="text-2xl text-rossy-pink" />
            <div>
              <h3 className="text-sm font-medium text-gray-600">Total Messages</h3>
              <p className="text-2xl font-bold text-gray-900">{analytics.totalMessages}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <FaExclamationCircle className="text-2xl text-red-500" />
            <div>
              <h3 className="text-sm font-medium text-gray-600">Unread</h3>
              <p className="text-2xl font-bold text-gray-900">{analytics.unreadMessages}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <FaEye className="text-2xl text-yellow-500" />
            <div>
              <h3 className="text-sm font-medium text-gray-600">Read</h3>
              <p className="text-2xl font-bold text-gray-900">{analytics.readMessages}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <FaCheckCircle className="text-2xl text-green-500" />
            <div>
              <h3 className="text-sm font-medium text-gray-600">Replied</h3>
              <p className="text-2xl font-bold text-gray-900">{analytics.repliedMessages}</p>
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
                className="pl-10 pr-4 py-2 border rounded-lg w-full sm:w-80"
              />
            </div>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg"
            >
              <option value="all">All Status</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
              <option value="replied">Replied</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowDeleteConfirm(true)}
              disabled={selectedContacts.size === 0 || actionLoading}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {actionLoading ? <FaSpinner className="animate-spin" /> : <FaTrashAlt />}
              Delete Selected ({selectedContacts.size})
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
                className="rounded"
              />
              <span className="text-sm text-gray-600">
                {pagination.totalItems || 0} contacts found
              </span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <FaSpinner className="animate-spin text-2xl text-rossy-pink" />
              <span className="ml-2 text-gray-600">Loading contacts...</span>
            </div>
          ) : contacts.length === 0 ? (
            <div className="text-center py-12">
              <FaEnvelope className="text-4xl text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No contacts found</p>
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
                      className="rounded"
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
                  <tr key={contact._id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedContacts.has(contact._id)}
                        onChange={() => handleSelectContact(contact._id)}
                        className="rounded"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{contact.name}</div>
                        <div className="text-sm text-gray-500">{contact.email}</div>
                        {contact.userId && (
                          <div className="text-xs text-blue-600">User: {contact.userId.name}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-gray-900 line-clamp-2">{contact.subject}</div>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={contact.status} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-gray-500">
                        {new Date(contact.createdAt).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-400">
                        {new Date(contact.createdAt).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => viewContactDetails(contact)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="View Details"
                        >
                          <FaEye />
                        </button>
                        <button
                          onClick={() => deleteContact(contact._id)}
                          disabled={actionLoading}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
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
                disabled={currentPage === 1}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-3 py-1 bg-rossy-pink text-white rounded">
                {currentPage}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
                disabled={currentPage === pagination.totalPages}
                className="px-3 py-1 border rounded disabled:opacity-50"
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
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Contact Details</h3>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-gray-600">Name</label>
                  <p className="text-gray-900">{selectedContact.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Email</label>
                  <p className="text-gray-900">{selectedContact.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Status</label>
                  <div className="mt-1">
                    <StatusBadge status={selectedContact.status} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Date Submitted</label>
                  <p className="text-gray-900">
                    {new Date(selectedContact.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-gray-600">Subject</label>
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg mt-1">
                  {selectedContact.subject}
                </p>
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-gray-600">Message</label>
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg mt-1 whitespace-pre-wrap">
                  {selectedContact.message}
                </p>
              </div>

              {selectedContact.adminNotes && (
                <div className="mb-6">
                  <label className="text-sm font-medium text-gray-600">Admin Notes</label>
                  <p className="text-gray-900 bg-yellow-50 p-3 rounded-lg mt-1">
                    {selectedContact.adminNotes}
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                {selectedContact.status !== "replied" && (
                  <button
                    onClick={() => updateContactStatus(selectedContact._id, "replied")}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {actionLoading ? <FaSpinner className="animate-spin" /> : <FaReply />}
                    Mark as Replied
                  </button>
                )}
                
                {selectedContact.status === "unread" && (
                  <button
                    onClick={() => updateContactStatus(selectedContact._id, "read")}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50"
                  >
                    {actionLoading ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                    Mark as Read
                  </button>
                )}

                <button
                  onClick={() => deleteContact(selectedContact._id)}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {actionLoading ? <FaSpinner className="animate-spin" /> : <FaTrashAlt />}
                  Delete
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
              <FaExclamationCircle className="text-4xl text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Confirm Delete</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete {selectedContacts.size} selected contact(s)?
                This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={actionLoading}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkDelete}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {actionLoading ? <FaSpinner className="animate-spin" /> : <FaTrashAlt />}
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contacts;