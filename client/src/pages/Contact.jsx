// src/pages/Contact.jsx - Client Contact Page
import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import axios from "axios";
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
} from "react-icons/fa";

const Contact = () => {
  const { userInfo: user } = useSelector((state) => state.orebiReducer);
  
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

  // Contact info
  const contactInfo = {
    email: "support@rossyhair.com",
    phone: "+234 123 456 7890",
    address: "123 Beauty Street, Lagos, Nigeria",
    hours: "Mon-Sat: 9AM-6PM WAT",
  };

  // Fetch user's previous contact messages
  const fetchUserContacts = async () => {
    if (!user) return;

    try {
      setContactsLoading(true);
      const response = await axios.get(`${serverUrl}/api/contact/my-contacts`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setUserContacts(response.data.data);
      }
    } catch (error) {
      console.error("Fetch user contacts error:", error);
    } finally {
      setContactsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserContacts();
  }, [user]);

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
    }

    if (!formData.message.trim()) {
      errors.message = "Message is required";
    } else if (formData.message.length < 10) {
      errors.message = "Message must be at least 10 characters long";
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

    if (!user) {
      toast.error("Please log in to send a message");
      return;
    }

    try {
      setFormLoading(true);
      const response = await axios.post(
        `${serverUrl}/api/contact`,
        formData,
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );

      if (response.data.success) {
        toast.success("Your message has been sent successfully! We'll get back to you soon.");
        setFormData({
          name: user?.name || "",
          email: user?.email || "",
          subject: "",
          message: "",
        });
        fetchUserContacts(); // Refresh the list
      }
    } catch (error) {
      console.error("Submit contact error:", error);
      const message = error.response?.data?.message || "Failed to send message. Please try again.";
      toast.error(message);
    } finally {
      setFormLoading(false);
    }
  };

  // View message details
  const viewMessage = (message) => {
    setSelectedMessage(message);
    setShowMessageModal(true);
  };

  // Status badge component
  const StatusBadge = ({ status }) => {
    const statusConfig = {
      unread: { color: "bg-red-100 text-red-700", label: "Pending", icon: FaClock },
      read: { color: "bg-yellow-100 text-yellow-700", label: "Under Review", icon: FaEye },
      replied: { color: "bg-green-100 text-green-700", label: "Responded", icon: FaReply },
    };

    const config = statusConfig[status] || statusConfig.unread;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full font-medium ${config.color}`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </span>
    );
  };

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
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all ${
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
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all ${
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
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all ${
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
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all resize-none ${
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
                  <p className="mt-1 text-xs text-gray-500">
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
                  disabled={formLoading || !user}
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
              </form>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            {/* Contact Details */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Contact Information</h3>
              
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

            {/* FAQ Preview */}
            <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl border border-pink-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Answers</h3>
              <div className="space-y-3">
                <div className="bg-white rounded-lg p-3">
                  <h4 className="font-semibold text-sm text-gray-900">Shipping Times</h4>
                  <p className="text-xs text-gray-600">Orders typically ship within 1-2 business days</p>
                </div>
                <div className="bg-white rounded-lg p-3">
                  <h4 className="font-semibold text-sm text-gray-900">Return Policy</h4>
                  <p className="text-xs text-gray-600">30-day return window for unused items</p>
                </div>
                <div className="bg-white rounded-lg p-3">
                  <h4 className="font-semibold text-sm text-gray-900">Wig Care</h4>
                  <p className="text-xs text-gray-600">Detailed care instructions included with each order</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Previous Messages Section */}
        {user && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Your Previous Messages</h2>
              <p className="text-sm text-gray-600">Track the status of your inquiries</p>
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
                  <p className="text-gray-500">No previous messages found</p>
                  <p className="text-sm text-gray-400">Your sent messages will appear here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userContacts.map((contact) => (
                    <div
                      key={contact._id}
                      className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => viewMessage(contact)}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-gray-900 truncate">
                              {contact.subject}
                            </h3>
                            <StatusBadge status={contact.status} />
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                            {contact.message}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>
                              {new Date(contact.createdAt).toLocaleDateString()}
                            </span>
                            <span>
                              {new Date(contact.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                        <button className="p-2 text-gray-400 hover:text-pink-600 transition-colors">
                          <FaEye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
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
                    ✕
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <StatusBadge status={selectedMessage.status} />
                  <span className="text-sm text-gray-500">
                    {new Date(selectedMessage.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="space-y-4">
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

                  {selectedMessage.adminNotes && (
                    <div>
                      <label className="text-sm font-semibold text-gray-600">Admin Response</label>
                      <p className="text-gray-900 bg-green-50 border border-green-200 p-3 rounded-lg mt-1">
                        {selectedMessage.adminNotes}
                      </p>
                    </div>
                  )}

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
                          This inquiry has been resolved
                        </p>
                      </div>
                      <p className="text-sm text-green-700 mt-1">
                        Check your email for our detailed response.
                      </p>
                    </div>
                  )}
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