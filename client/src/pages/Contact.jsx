// src/pages/Contact.jsx - Fixed Client Contact Page
import React, { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import axios from "axios";
import DOMPurify from "dompurify";
import { serverUrl } from "../../config";
import {
  FaEnvelope,
  FaUser,
  FaPaperPlane,
  FaSpinner,
  FaCheckCircle,
  FaExclamationCircle,
  FaEye,
  FaReply,
  FaClock,
  FaPhone,
  FaMapMarkerAlt,
  FaComments,
  FaTimes,
  FaInfoCircle,
  FaQuestionCircle,
  FaHistory,
  FaLock
} from "react-icons/fa";

const Contact = () => {
  // Fixed Redux state access - check both possible locations for user data
  const authState = useSelector((state) => state.auth);
  const orebiState = useSelector((state) => state.orebi);
  
  // Get user and token from either auth or orebi state
  const user = authState?.user || orebiState?.userInfo;
  const token = authState?.token || orebiState?.token;

  // Form state
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    subject: "",
    message: "",
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // User's previous contacts
  const [userContacts, setUserContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  // Contact info
  const contactInfo = {
    email: "support@rossyhair.com",
    phone: "+234 123 456 7890",
    address: "123 Beauty Street, Lagos, Nigeria",
    hours: "Mon-Sat: 9AM-6PM WAT",
  };

  // Sanitize input to prevent XSS
  const sanitizeInput = useCallback((input) => {
    return DOMPurify.sanitize(input);
  }, []);

  // Fetch user's previous contact messages
  const fetchUserContacts = useCallback(async (page = 1) => {
    if (!user || !token) return;

    try {
      setContactsLoading(true);
      const response = await axios.get(`${serverUrl}/api/contact/my-contacts`, {
        headers: { 
          Authorization: `Bearer ${token}`,
        },
        params: { page, limit: 5 },
        timeout: 10000 // 10 second timeout
      });

      if (response.data.success) {
        setUserContacts(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error("Fetch user contacts error:", error);
      if (error.code === 'ECONNABORTED') {
        toast.error("Request timeout. Please try again.");
      } else if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
      } else if (error.response?.status === 429) {
        toast.error("Too many requests. Please slow down.");
      } else {
        toast.error("Failed to load your messages");
      }
    } finally {
      setContactsLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    fetchUserContacts(currentPage);
  }, [fetchUserContacts, currentPage]);
// Add this useEffect to handle token from localStorage as fallback
useEffect(() => {
  const checkAuth = () => {
    // Try to get token from localStorage as fallback
    const localToken = localStorage.getItem("token");
    const localUser = JSON.parse(localStorage.getItem("user"));
    
    if (!token && localToken) {
      // If we have a token in localStorage but not in Redux,
      // we might need to dispatch an action to update the state
      console.log("Found token in localStorage, updating state");
      
      // For immediate UI update, we can set the form data
      if (localUser) {
        setFormData(prev => ({
          ...prev,
          name: localUser.name || "",
          email: localUser.email || "",
        }));
      }
    }
  };
  
  checkAuth();
}, [token, user]);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || "",
        email: user.email || "",
      }));
    }
  }, [user]);

  // Form validation
  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!formData.subject.trim()) {
      errors.subject = "Subject is required";
    } else if (formData.subject.length < 3) {
      errors.subject = "Subject must be at least 3 characters long";
    }

    if (!formData.message.trim()) {
      errors.message = "Message is required";
    } else if (formData.message.length < 10) {
      errors.message = "Message must be at least 10 characters long";
    } else if (formData.message.length > 500) {
      errors.message = "Message must be less than 500 characters";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  // Submit contact form
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error("Please fix the errors below");
      return;
    }

    if (!user || !token) {
      toast.error("Please log in to send a message");
      return;
    }
    // Check both Redux state and localStorage for auth
  const effectiveToken = token || localStorage.getItem("token");
  const effectiveUser = user || JSON.parse(localStorage.getItem("user"));

  if (!effectiveUser || !effectiveToken) {
    toast.error("Please log in to send a message");
    return;
  }

    try {
      setFormLoading(true);
      
      // Create sanitized data for submission
      const submitData = {
        name: sanitizeInput(formData.name),
        email: sanitizeInput(formData.email),
        subject: sanitizeInput(formData.subject),
        message: sanitizeInput(formData.message)
      };
      
      console.log("Sending message with data:", submitData);
      console.log("Using token:", token ? "Token exists" : "No token");
      
      const response = await axios.post(
        `${serverUrl}/api/contact`,
        submitData,
        { 
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        toast.success("Your message has been sent successfully! We'll get back to you soon.");
        setFormData({
          name: user?.name || "",
          email: user?.email || "",
          subject: "",
          message: "",
        });
        setFormErrors({});
        fetchUserContacts(1); // Refresh the list and go to first page
        setCurrentPage(1);
      }
    } catch (error) {
      console.error("Submit contact error:", error);
      
      // More detailed error logging
      if (error.response) {
        console.error("Response data:", error.response.data);
        console.error("Response status:", error.response.status);
        console.error("Response headers:", error.response.headers);
      } else if (error.request) {
        console.error("Request data:", error.request);
      }
      
      const message = error.response?.data?.message || "Failed to send message. Please try again.";
      if (error.response?.status === 401) {
        // Token might be expired, clear storage
      localStorage.removeItem("token");
      localStorage.removeItem("user");
        toast.error("Session expired. Please login again.");
      } else if (error.response?.status === 429) {
        toast.error("Too many requests. Please slow down.");
      } else if (error.response?.status === 400) {
        toast.error("Invalid data. Please check your inputs.");
      } else if (error.response?.status === 500) {
        toast.error("Server error. Please try again later.");
      } else if (error.code === 'NETWORK_ERROR') {
        toast.error("Network error. Please check your connection.");
      } else {
        toast.error(message);
      }
    } finally {
      setFormLoading(false);
    }
  };

  // View message details
  const viewMessage = useCallback((message) => {
    setSelectedMessage(message);
    setShowMessageModal(true);
  }, []);

  // Status badge component
  const StatusBadge = useCallback(({ status }) => {
    const statusConfig = {
      unread: { 
        color: "bg-red-100 text-red-700", 
        label: "Pending", 
        icon: FaClock,
        description: "Your message is waiting to be reviewed"
      },
      read: { 
        color: "bg-yellow-100 text-yellow-700", 
        label: "Under Review", 
        icon: FaEye,
        description: "Our team is reviewing your message"
      },
      replied: { 
        color: "bg-green-100 text-green-700", 
        label: "Responded", 
        icon: FaReply,
        description: "We've responded to your message"
      },
    };

    const config = statusConfig[status] || statusConfig.unread;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full font-medium ${config.color}`}>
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
          No replies yet. Our team will respond soon.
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
                  {reply.adminId?.name || 'Rossy Hair Support'}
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

  // FAQ data
  const faqItems = [
    {
      question: "How long does shipping take?",
      answer: "Orders typically ship within 1-2 business days. Delivery time depends on your location."
    },
    {
      question: "What's your return policy?",
      answer: "We offer a 30-day return window for unused items in original packaging."
    },
    {
      question: "How do I care for my wig?",
      answer: "Detailed care instructions are included with each order. Use sulfate-free products."
    },
    {
      question: "Do you offer custom colors?",
      answer: "Yes! Contact us with your specific color requirements for custom orders."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Get in Touch</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Have questions about our wigs or need support? We're here to help! 
            Send us a message and our team will get back to you as soon as possible.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-6">
                <h2 className="text-2xl font-bold text-white mb-2">Send us a Message</h2>
                <p className="text-pink-100">Fill out the form below and we'll respond within 24 hours</p>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                      <FaUser className="inline w-4 h-4 mr-2" />
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      disabled={formLoading}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all disabled:bg-gray-50 disabled:cursor-not-allowed ${
                        formErrors.name ? 'border-red-300' : 'border-gray-200'
                      }`}
                      placeholder="Enter your full name"
                    />
                    {formErrors.name && (
                      <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                        <FaExclamationCircle className="w-3 h-3" />
                        {formErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                      <FaEnvelope className="inline w-4 h-4 mr-2" />
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={formLoading}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all disabled:bg-gray-50 disabled:cursor-not-allowed ${
                        formErrors.email ? 'border-red-300' : 'border-gray-200'
                      }`}
                      placeholder="Enter your email address"
                    />
                    {formErrors.email && (
                      <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                        <FaExclamationCircle className="w-3 h-3" />
                        {formErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-semibold text-gray-700 mb-2">
                    <FaComments className="inline w-4 h-4 mr-2" />
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    disabled={formLoading}
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all disabled:bg-gray-50 disabled:cursor-not-allowed ${
                      formErrors.subject ? 'border-red-300' : 'border-gray-200'
                    }`}
                    placeholder="What's this about?"
                  />
                  {formErrors.subject && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <FaExclamationCircle className="w-3 h-3" />
                      {formErrors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    value={formData.message}
                    onChange={handleInputChange}
                    disabled={formLoading}
                    maxLength={500}
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all resize-none disabled:bg-gray-50 disabled:cursor-not-allowed ${
                      formErrors.message ? 'border-red-300' : 'border-gray-200'
                    }`}
                    placeholder="Tell us how we can help you..."
                  />
                  {formErrors.message && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <FaExclamationCircle className="w-3 h-3" />
                      {formErrors.message}
                    </p>
                  )}
                  <p className={`mt-1 text-xs ${formData.message.length > 450 ? 'text-red-500' : 'text-gray-500'}`}>
                    {formData.message.length}/500 characters
                  </p>
                </div>

                {!user && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <FaExclamationCircle className="text-yellow-600 mt-0.5" />
                      <div>
                        <p className="text-sm text-yellow-800 font-medium">Login Required</p>
                        <p className="text-sm text-yellow-700">
                          You need to be logged in to send a message. 
                          <a href="/signin" className="underline ml-1 hover:text-yellow-900">
                            Login here
                          </a>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={formLoading || !user || !token}
                  className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold py-4 px-6 rounded-xl hover:from-pink-600 hover:to-rose-600 focus:ring-4 focus:ring-pink-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
                >
                  {formLoading ? (
                    <>
                      <FaSpinner className="animate-spin w-5 h-5" />
                      Sending Message...
                    </>
                  ) : (
                    <>
                      <FaPaperPlane className="w-5 h-5" />
                      Send Message
                    </>
                  )}
                </button>

                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="flex items-start gap-2">
                    <FaLock className="text-blue-600 mt-1 flex-shrink-0" />
                    <p className="text-sm text-blue-700">
                      Your message will be securely stored and our support team will respond via email.
                      You can track the status of your inquiry here.
                    </p>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Contact Information & FAQ */}
          <div className="space-y-6">
            {/* Contact Details */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FaPhone className="text-pink-500" />
                Contact Information
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="bg-pink-100 p-3 rounded-xl">
                    <FaEnvelope className="w-5 h-5 text-pink-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Email</h4>
                    <p className="text-gray-600">{contactInfo.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-pink-100 p-3 rounded-xl">
                    <FaPhone className="w-5 h-5 text-pink-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Phone</h4>
                    <p className="text-gray-600">{contactInfo.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-pink-100 p-3 rounded-xl">
                    <FaMapMarkerAlt className="w-5 h-5 text-pink-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Address</h4>
                    <p className="text-gray-600">{contactInfo.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-pink-100 p-3 rounded-xl">
                    <FaClock className="w-5 h-5 text-pink-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Business Hours</h4>
                    <p className="text-gray-600">{contactInfo.hours}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQ Section */}
            <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl border border-pink-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <FaQuestionCircle className="text-pink-500" />
                Frequently Asked Questions
              </h3>
              <div className="space-y-3">
                {faqItems.map((faq, index) => (
                  <div key={index} className="bg-white rounded-lg p-3 border border-pink-100">
                    <h4 className="font-semibold text-sm text-gray-900 mb-1">{faq.question}</h4>
                    <p className="text-xs text-gray-600">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Previous Messages Section */}
        {user && token && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <FaComments className="text-pink-500" />
                Your Previous Messages
              </h2>
              <p className="text-sm text-gray-600">Track the status of your inquiries and view responses</p>
            </div>

            <div className="p-6">
              {contactsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <FaSpinner className="animate-spin text-2xl text-pink-500 mr-3" />
                  <span className="text-gray-600">Loading your messages...</span>
                </div>
              ) : userContacts.length === 0 ? (
                <div className="text-center py-8">
                  <FaComments className="text-4xl text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-2">No messages found</p>
                  <p className="text-sm text-gray-400">Your sent messages will appear here</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {userContacts.map((contact) => (
                      <div
                        key={contact._id}
                        className="border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-pink-200 transition-all cursor-pointer"
                        onClick={() => viewMessage(contact)}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <h3 className="font-semibold text-gray-900 truncate">
                                {contact.subject}
                              </h3>
                              <StatusBadge status={contact.status} />
                              {contact.replies && contact.replies.length > 0 && (
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                                  {contact.replies.length} {contact.replies.length === 1 ? 'reply' : 'replies'}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                              {contact.message}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span>
                                {new Date(contact.createdAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </span>
                              <span>
                                {new Date(contact.createdAt).toLocaleTimeString('en-US', {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                          </div>
                          <button className="p-2 text-gray-400 hover:text-pink-600 transition-colors flex-shrink-0">
                            <FaEye className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="text-sm text-gray-700">
                        Showing {((currentPage - 1) * pagination.itemsPerPage) + 1} to{' '}
                        {Math.min(currentPage * pagination.itemsPerPage, pagination.totalItems)} of{' '}
                        {pagination.totalItems} messages
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1 || contactsLoading}
                          className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Previous
                        </button>
                        <span className="px-3 py-1 bg-pink-500 text-white rounded-lg font-medium">
                          {currentPage}
                        </span>
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
                          disabled={currentPage === pagination.totalPages || contactsLoading}
                          className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* Message Detail Modal */}
        {showMessageModal && selectedMessage && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-6 text-white">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold">Message Details</h3>
                  <button
                    onClick={() => setShowMessageModal(false)}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <FaTimes className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <StatusBadge status={selectedMessage.status} />
                  <span className="text-sm text-gray-500">
                    {new Date(selectedMessage.createdAt).toLocaleString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Subject</label>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-lg mt-1">
                      {selectedMessage.subject}
                    </p>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-600">Your Message</label>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-lg mt-1 whitespace-pre-wrap">
                      {selectedMessage.message}
                    </p>
                  </div>

                  {/* Reply Thread */}
                  <div>
                    <label className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                      <FaHistory className="text-pink-500" />
                      Response History
                    </label>
                    <div className="mt-2">
                      <ReplyThread replies={selectedMessage.replies} />
                    </div>
                  </div>

                  {selectedMessage.adminNotes && (
                    <div>
                      <label className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                        <FaReply className="text-green-600" />
                        Admin Notes
                      </label>
                      <p className="text-gray-900 bg-green-50 border border-green-200 p-3 rounded-lg mt-1 whitespace-pre-wrap">
                        {selectedMessage.adminNotes}
                      </p>
                    </div>
                  )}

                  {/* Status Information */}
                  <div className="border-t border-gray-200 pt-4">
                    {selectedMessage.status === 'unread' && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                          <FaClock className="text-yellow-600" />
                          <p className="text-sm text-yellow-800 font-medium">
                            Your message is pending review
                          </p>
                        </div>
                        <p className="text-sm text-yellow-700 mt-1">
                          We'll review your message and get back to you within 24 hours.
                        </p>
                      </div>
                    )}

                    {selectedMessage.status === 'read' && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                          <FaEye className="text-blue-600" />
                          <p className="text-sm text-blue-800 font-medium">
                            Your message is under review
                          </p>
                        </div>
                        <p className="text-sm text-blue-700 mt-1">
                          Our team is working on your inquiry and will respond soon.
                        </p>
                      </div>
                    )}

                    {selectedMessage.status === 'replied' && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                          <FaCheckCircle className="text-green-600" />
                          <p className="text-sm text-green-800 font-medium">
                            This inquiry has been responded to
                          </p>
                        </div>
                        <p className="text-sm text-green-700 mt-1">
                          Check the response history above for our detailed replies.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Contact;