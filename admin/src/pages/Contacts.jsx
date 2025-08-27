// src/pages/Contacts.jsx
import React, { useState, useMemo } from "react";
import toast from "react-hot-toast";
import PremiumMessage from "../components/PremiumMessage";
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
} from "react-icons/fa";

/**
 * Contacts management page — contains:
 * - Feature checklist
 * - Templates manager (create/edit/send)
 * - Analytics summary cards
 * - Bulk operations (CSV import + bulk delete)
 * - Segmentation / filtering UI
 * - Priority support ticket list
 *
 * NOTE: This is UI-only. Wire these actions to your admin API endpoints:
 *  - GET /admin/contacts
 *  - POST /admin/contacts/import
 *  - POST /admin/contacts/bulk-delete
 *  - GET /admin/contacts/analytics
 *  - GET/POST /admin/contacts/templates
 *  - GET /admin/support/tickets
 *  - POST /admin/support/tickets/:id/assign / escalate / respond
 */

const initialTemplates = [
  {
    id: "tmpl-1",
    name: "Order confirmation (Rossy)",
    subject: "Your Rossy Hair order has been received",
    snippet: "Thanks for ordering — we’ve received your order and will process it shortly.",
  },
  {
    id: "tmpl-2",
    name: "Shipping update",
    subject: "Your Rossy Hair order is on the way!",
    snippet: "Great news — your wig is in transit. Track here: ...",
  },
  {
    id: "tmpl-3",
    name: "Support - refund policy",
    subject: "Rossy Hair — Refund & Return",
    snippet: "We’re sorry to hear about that. Please find our refund policy...",
  },
];

const demoTickets = [
  {
    id: "TCK-1001",
    subject: "Order not delivered",
    customer: "Ada I",
    priority: "High",
    status: "Open",
    createdAt: "2025-08-10",
  },
  {
    id: "TCK-1002",
    subject: "Wrong wig color",
    customer: "Chinelo O",
    priority: "Medium",
    status: "Open",
    createdAt: "2025-08-12",
  },
  {
    id: "TCK-1003",
    subject: "How to maintain body wave?",
    customer: "Sade K",
    priority: "Low",
    status: "Resolved",
    createdAt: "2025-07-31",
  },
];

const Contacts = () => {
  const [templates, setTemplates] = useState(initialTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedContacts, setSelectedContacts] = useState(new Set());
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("All");
  const [tickets] = useState(demoTickets);

  // demo analytics values — replace with API data
  const analytics = useMemo(
    () => ({
      totalMessages: 1248,
      avgResponseMins: 45,
      openTickets: tickets.filter((t) => t.status !== "Resolved").length,
      automatedRepliesSent: 532,
    }),
    [tickets]
  );

  // demo contact list (replace with GET /admin/contacts)
  const contacts = [
    { id: "c1", name: "Ada I", email: "ada@example.com", segment: "VIP", lastMessage: "Order not delivered" },
    { id: "c2", name: "Chinelo O", email: "chinelo@example.com", segment: "New", lastMessage: "Wrong wig color" },
    { id: "c3", name: "Sade K", email: "sade@example.com", segment: "Repeat", lastMessage: "How to maintain body wave?" },
    { id: "c4", name: "Ngozi M", email: "ngozi@example.com", segment: "VIP", lastMessage: "Is this hair Brazilian?" },
  ];

  const filteredContacts = contacts.filter(
    (c) => (segment === "All" || c.segment === segment) && (c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()))
  );

  // --------- handlers (wire to APIs) ----------
  const handleImportCSV = () => {
    // TODO: open file picker & POST CSV to /admin/contacts/import
    toast.success("CSV import triggered (wire to API)");
  };

  const handleBulkDelete = async () => {
    if (selectedContacts.size === 0) {
      toast.error("No contacts selected");
      return;
    }
    // TODO: POST /admin/contacts/bulk-delete with selected IDs
    toast.success(`Deleted ${selectedContacts.size} contact(s) (demo)`);
    setSelectedContacts(new Set());
  };

  const handleSelectContact = (id) => {
    setSelectedContacts((prev) => {
      const copy = new Set(prev);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      return copy;
    });
  };

  const handleSendTemplate = (tmpl) => {
    // TODO: POST /admin/contacts/send-template with contact(s) & template
    toast.success(`Template "${tmpl.name}" queued to send`);
  };

  const handleCreateTemplate = () => {
    const newTmpl = {
      id: `tmpl-${Date.now()}`,
      name: `Untitled ${templates.length + 1}`,
      subject: "New template",
      snippet: "Write your message here...",
    };
    setTemplates((prev) => [newTmpl, ...prev]);
    toast.success("Template created");
  };

  const handleDeleteTemplate = (id) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    toast.success("Template deleted");
    if (selectedTemplate?.id === id) setSelectedTemplate(null);
  };

  const handleAssignTicket = (id) => {
    // TODO: POST /admin/support/tickets/:id/assign
    toast.success(`Ticket ${id} assigned`);
  };

  const handleEscalateTicket = (id) => {
    // TODO: POST /admin/support/tickets/:id/escalate
    toast.success(`Ticket ${id} escalated`);
  };

  // --------- UI ----------
  return (
    <div className="p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Contacts Management</h1>
        <p className="text-gray-600">Manage customer contacts, templates and support tickets</p>
        
      </header>

      {/* Analytics + Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Analytics cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <FaChartLine className="text-2xl text-rossy-pink" />
                <div>
                  <h3 className="text-sm font-medium text-gray-600">Total Messages</h3>
                  <p className="text-2xl font-bold text-gray-900">{analytics.totalMessages}</p>
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-500">Messages received across email, forms & chat.</p>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <FaEnvelope className="text-2xl text-rossy-pink" />
              <div>
                <h3 className="text-sm font-medium text-gray-600">Automated Replies</h3>
                <p className="text-2xl font-bold text-gray-900">{analytics.automatedRepliesSent}</p>
              </div>
            </div>
            <p className="text-xs text-gray-500">Auto-responses sent using templates.</p>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <FaExclamationCircle className="text-2xl text-yellow-500" />
              <div>
                <h3 className="text-sm font-medium text-gray-600">Open Support Tickets</h3>
                <p className="text-2xl font-bold text-gray-900">{analytics.openTickets}</p>
              </div>
            </div>
            <p className="text-xs text-gray-500">Tickets that need attention by support team.</p>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <FaCheckCircle className="text-2xl text-green-500" />
              <div>
                <h3 className="text-sm font-medium text-gray-600">Avg. Response (mins)</h3>
                <p className="text-2xl font-bold text-gray-900">{analytics.avgResponseMins}</p>
              </div>
            </div>
            <p className="text-xs text-gray-500">Average response time to customers.</p>
          </div>
        </div>

        {/* Quick actions / Bulk operations */}
        <aside className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h4 className="font-semibold text-gray-800 mb-3">Quick Actions</h4>

          <div className="space-y-3">
            <button
              onClick={handleImportCSV}
              className="w-full flex items-center gap-2 justify-center px-3 py-2 rounded-lg border border-dashed border-gray-300 hover:bg-rossy-pink/10 transition"
            >
              <FaUpload /> <span>Import contacts (CSV)</span>
            </button>

            <button
              onClick={handleBulkDelete}
              className="w-full flex items-center gap-2 justify-center px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
            >
              <FaTrashAlt /> <span>Delete selected</span>
            </button>

            <div className="mt-2">
              <label className="text-xs text-gray-500">Segment</label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="w-full mt-1 p-2 border rounded-lg"
              >
                <option value="All">All</option>
                <option value="VIP">VIP</option>
                <option value="Repeat">Repeat</option>
                <option value="New">New</option>
              </select>
            </div>
          </div>
        </aside>
      </section>

      {/* Contacts table + Templates manager */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Contacts list */}
        <div className="lg:col-span-2 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search contacts by name or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="px-3 py-2 border rounded-lg w-72"
              />
              <button className="px-3 py-2 rounded-lg border hover:bg-gray-50 flex items-center gap-2">
                <FaFilter /> Filter
              </button>
            </div>
            <div className="text-sm text-gray-500">Showing {filteredContacts.length} contacts</div>
          </div>

          <div className="space-y-3">
            {filteredContacts.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-4 p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <input
                    aria-label={`Select ${c.name}`}
                    type="checkbox"
                    checked={selectedContacts.has(c.id)}
                    onChange={() => handleSelectContact(c.id)}
                  />
                  <div>
                    <div className="font-medium text-gray-900">{c.name}</div>
                    <div className="text-xs text-gray-500">{c.email} • <span className="italic">{c.segment}</span></div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-700">{c.lastMessage}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Templates manager */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold">Email Templates</h4>
            <div className="flex items-center gap-2">
              <button onClick={handleCreateTemplate} className="px-3 py-1 rounded-lg bg-rossy-pink text-white text-sm">
                Create
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {templates.map((t) => (
              <div key={t.id} className="p-3 bg-gray-50 rounded-lg flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium text-gray-900">{t.name}</div>
                  <div className="text-xs text-gray-500">{t.subject}</div>
                  <div className="text-xs text-gray-400 mt-1">{t.snippet}</div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={() => handleSendTemplate(t)}
                    className="px-3 py-1 rounded-lg bg-green-600 text-white text-sm flex items-center gap-2"
                  >
                    <FaPaperPlane />Send
                  </button>
                  <button
                    onClick={() => {
                      setSelectedTemplate(t);
                      toast("Template open for edit (UI only)", { icon: "✏️" });
                    }}
                    className="px-3 py-1 rounded-lg border text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteTemplate(t.id)}
                    className="px-3 py-1 rounded-lg border text-sm text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {selectedTemplate && (
              <div className="mt-4 p-3 border rounded-lg bg-white">
                <h5 className="font-medium mb-2">Editing: {selectedTemplate.name}</h5>
                <textarea
                  rows={6}
                  defaultValue={`${selectedTemplate.subject}\n\n${selectedTemplate.snippet}`}
                  className="w-full p-2 border rounded"
                />
                <div className="flex justify-end mt-2 gap-2">
                  <button
                    onClick={() => {
                      setSelectedTemplate(null);
                      toast.success("Changes saved (demo)");
                    }}
                    className="px-3 py-1 rounded-lg bg-rossy-pink text-white"
                  >
                    Save
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Priority Support Ticket System */}
      <section className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Priority Support Tickets</h3>
          <div className="text-sm text-gray-500">Manage and escalate priority issues</div>
        </div>

        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
              <div>
                <div className="flex items-center gap-3">
                  <div className="font-medium">{t.subject}</div>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${t.priority === "High" ? "bg-red-100 text-red-700" : t.priority === "Medium" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                    {t.priority}
                  </span>
                </div>
                <div className="text-xs text-gray-500">{t.customer} • {t.createdAt} • {t.status}</div>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => handleAssignTicket(t.id)} className="px-3 py-1 rounded-lg border text-sm">Assign</button>
                <button onClick={() => handleEscalateTicket(t.id)} className="px-3 py-1 rounded-lg bg-red-600 text-white text-sm">Escalate</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Contacts;
