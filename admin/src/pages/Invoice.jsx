// src/pages/Invoice.jsx
import React, { useMemo, useState } from "react";
import {
  FaFileInvoice,
  FaLock,
  FaHeart,
  FaDownload,
  FaPrint,
  FaSearch,
  FaFileAlt,
  FaUsers,
} from "react-icons/fa";
import toast from "react-hot-toast";

/**
 * Invoice management page for Rossy Hair admin.
 *
 * Features implemented:
 *  - Search & filter orders
 *  - Order list with bulk selection
 *  - Generate invoice (creates invoice object from order)
 *  - Bulk invoice creation
 *  - PDF export / Print (opens print window - user can Save as PDF)
 *  - Detailed billing breakdown in preview
 *
 * TODOs:
 *  - Wire the following endpoints on the server and call them where noted:
 *      GET  /admin/orders?filter...
 *      POST /admin/invoices           (create invoice)
 *      POST /admin/invoices/bulk     (bulk create)
 *      GET  /admin/invoices/:id/pdf  (optional server-side PDF generation)
 *  - Replace demoOrders with data fetched from API
 */

const demoOrders = [
  {
    id: "ORD-1001",
    customer: "Ada I",
    email: "ada@example.com",
    date: "2025-08-05",
    status: "Paid",
    items: [
      { sku: "WHF-18-150", name: "Body Wave Lace Front — 18in", qty: 1, price: 120.0 },
      { sku: "CLS-01", name: "Silk Cap Protector", qty: 1, price: 5.0 },
    ],
    shipping: 8.99,
    discount: 0,
    taxRate: 0.075,
  },
  {
    id: "ORD-1002",
    customer: "Chinelo O",
    email: "chinelo@example.com",
    date: "2025-08-10",
    status: "Unpaid",
    items: [
      { sku: "DW-FR-22", name: "Deep Wave Full Lace — 22in", qty: 1, price: 199.0 },
    ],
    shipping: 10.0,
    discount: 10.0,
    taxRate: 0.075,
  },
  {
    id: "ORD-1003",
    customer: "Sade K",
    email: "sade@example.com",
    date: "2025-07-31",
    status: "Refunded",
    items: [{ sku: "STR-14", name: "Straight Glueless — 14in", qty: 2, price: 65.0 }],
    shipping: 0,
    discount: 0,
    taxRate: 0.075,
  },
];

const formatMoney = (n) => `$${n.toFixed(2)}`;

const Invoice = () => {
  // UI state
  const [orders] = useState(demoOrders); // replace with fetched data
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrders, setSelectedOrders] = useState(new Set());
  const [activeOrder, setActiveOrder] = useState(null);
  const [invoices, setInvoices] = useState([]); // store created invoices client-side (demo)

  // derived filtered list
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchQuery =
        o.id.toLowerCase().includes(query.toLowerCase()) ||
        o.customer.toLowerCase().includes(query.toLowerCase()) ||
        o.email.toLowerCase().includes(query.toLowerCase());
      const matchStatus = statusFilter === "All" || o.status === statusFilter;
      return matchQuery && matchStatus;
    });
  }, [orders, query, statusFilter]);

  // --- helpers ---
  const toggleSelectOrder = (orderId) => {
    setSelectedOrders((prev) => {
      const copy = new Set(prev);
      if (copy.has(orderId)) copy.delete(orderId);
      else copy.add(orderId);
      return copy;
    });
  };

  const selectAllVisible = () => {
    const allIds = filteredOrders.map((o) => o.id);
    setSelectedOrders(new Set(allIds));
  };

  const clearSelection = () => setSelectedOrders(new Set());

  // Generate invoice object from order (client-side demo)
  const generateInvoiceFromOrder = (order) => {
    const lineSubtotal = order.items.reduce((s, it) => s + it.price * it.qty, 0);
    const tax = (lineSubtotal - (order.discount || 0)) * (order.taxRate || 0);
    const total = lineSubtotal - (order.discount || 0) + (order.shipping || 0) + tax;
    const invoice = {
      id: `INV-${Date.now()}`,
      orderId: order.id,
      customer: order.customer,
      email: order.email,
      date: new Date().toISOString().split("T")[0],
      items: order.items,
      subTotal: lineSubtotal,
      discount: order.discount || 0,
      shipping: order.shipping || 0,
      tax,
      total,
    };
    return invoice;
  };

  // Create single invoice (TODO: POST /admin/invoices)
  const handleGenerateInvoice = (order) => {
    const invoice = generateInvoiceFromOrder(order);
    // TODO: POST invoice to server and receive persisted invoice (id/pdf link)
    setInvoices((prev) => [invoice, ...prev]);
    toast.success(`Invoice created for ${order.id}`);
    setActiveOrder(invoice);
  };

  // Bulk invoice creation (TODO: POST /admin/invoices/bulk)
  const handleBulkCreate = () => {
    if (selectedOrders.size === 0) {
      toast.error("No orders selected for bulk invoice creation");
      return;
    }
    const created = [];
    orders.forEach((o) => {
      if (selectedOrders.has(o.id)) {
        const inv = generateInvoiceFromOrder(o);
        created.push(inv);
      }
    });
    // TODO: send created array to server for persistent creation
    setInvoices((prev) => [...created, ...prev]);
    toast.success(`Created ${created.length} invoice(s)`);
    clearSelection();
    if (created.length) setActiveOrder(created[0]);
  };

  // Print / open printable invoice window. Users can choose "Save as PDF" to export as PDF.
  // For server-side PDF generation, call GET /admin/invoices/:id/pdf and download the file.
  const openPrintWindow = (html) => {
    const w = window.open("", "_blank", "noopener,noreferrer");
    if (!w) {
      toast.error("Unable to open print window (popup blocked).");
      return;
    }
    w.document.write(`
      <html>
        <head>
          <title>Invoice</title>
          <meta name="viewport" content="width=device-width,initial-scale=1"/>
          <style>
            body { font-family: Arial, Helvetica, sans-serif; padding: 20px; color: #111; }
            .invoice { max-width: 800px; margin: 0 auto; }
            .header { display:flex; justify-content:space-between; align-items:center; margin-bottom: 20px; }
            .items { width:100%; border-collapse: collapse; margin-top: 10px; }
            .items th, .items td { border: 1px solid #ddd; padding: 8px; text-align:left; }
            .totals { margin-top: 10px; width:100%; }
          </style>
        </head>
        <body>
          <div class="invoice">
            ${html}
          </div>
        </body>
      </html>
    `);
    w.document.close();
    w.focus();
    // call print after a short timeout so rendering completes
    setTimeout(() => {
      w.print();
    }, 300);
  };

  // Export a generated invoice (client-side print approach)
  const handleExportPDF = (invoice) => {
    if (!invoice) {
      toast.error("No invoice selected for export");
      return;
    }
    // Build HTML preview for the invoice
    const invoiceHtml = buildInvoiceHtml(invoice);
    openPrintWindow(invoiceHtml);
    toast.success("Print dialog opened. Choose 'Save as PDF' to export.");
  };

  // Print invoice (same approach as export but explicitly labelled)
  const handlePrint = (invoice) => {
    if (!invoice) {
      toast.error("Select an invoice to print");
      return;
    }
    const invoiceHtml = buildInvoiceHtml(invoice);
    openPrintWindow(invoiceHtml);
  };

  // Build HTML snippet for print/preview (simple, portable)
  const buildInvoiceHtml = (invoice) => {
    const lines = invoice.items
      .map(
        (it) =>
          `<tr><td>${it.sku}</td><td>${escapeHtml(it.name)}</td><td style="text-align:right">${it.qty}</td><td style="text-align:right">${formatMoney(it.price)}</td><td style="text-align:right">${formatMoney(it.qty * it.price)}</td></tr>`
      )
      .join("");
    return `
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 20px;">
          <div>
            <h2 style="margin:0">Rossy Hair</h2>
            <div>Invoice: ${invoice.id}</div>
            <div>Order: ${invoice.orderId}</div>
          </div>
          <div style="text-align:right">
            <strong>${invoice.customer}</strong><br/>
            ${invoice.email}<br/>
            <small>${invoice.date}</small>
          </div>
        </div>

        <table class="items">
          <thead>
            <tr>
              <th>SKU</th><th>Description</th><th style="text-align:right">Qty</th><th style="text-align:right">Unit</th><th style="text-align:right">Line</th>
            </tr>
          </thead>
          <tbody>
            ${lines}
          </tbody>
        </table>

        <table class="totals">
          <tr><td style="text-align:right; padding-top:10px">Subtotal:</td><td style="text-align:right; padding-top:10px">${formatMoney(invoice.subTotal)}</td></tr>
          <tr><td style="text-align:right">Discount:</td><td style="text-align:right">${formatMoney(invoice.discount)}</td></tr>
          <tr><td style="text-align:right">Shipping:</td><td style="text-align:right">${formatMoney(invoice.shipping)}</td></tr>
          <tr><td style="text-align:right">Tax:</td><td style="text-align:right">${formatMoney(invoice.tax)}</td></tr>
          <tr><td style="text-align:right; font-weight:700; padding-top:8px">Total:</td><td style="text-align:right; font-weight:700; padding-top:8px">${formatMoney(invoice.total)}</td></tr>
        </table>

        <div style="margin-top:20px; font-size:12px; color:#666">Thank you for shopping with Rossy Hair. For returns & refunds, visit our policy page.</div>
      </div>
    `;
  };

  const escapeHtml = (unsafe) =>
    String(unsafe)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  // --- UI render ---
  return (
    <div className="p-4 sm:p-6">
      {/* Header */}
      <div className="mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invoice Management</h1>
          <p className="text-gray-600">Generate, export and manage invoices for Rossy Hair orders</p>
        </div>
      </div>

      {/* Feature / CTA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-start gap-4">
            <div className="p-3 rounded-lg bg-rossy-pink/10 text-rossy-pink">
              <FaFileInvoice className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700">Professional invoice generation</h3>
              <p className="text-xs text-gray-500">Create detailed invoices with tax, shipping and discounts.</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-start gap-4">
            <div className="p-3 rounded-lg bg-rossy-pink/10 text-rossy-pink">
              <FaDownload className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700">PDF export & download</h3>
              <p className="text-xs text-gray-500">Open print dialog and save as PDF. Optionally swap for server-generated PDFs.</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-start gap-4">
            <div className="p-3 rounded-lg bg-rossy-pink/10 text-rossy-pink">
              <FaSearch className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700">Order filtering & search</h3>
              <p className="text-xs text-gray-500">Search orders by id, customer or email and quick-filter by status.</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-start gap-4">
            <div className="p-3 rounded-lg bg-rossy-pink/10 text-rossy-pink">
              <FaUsers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700">Bulk invoice creation</h3>
              <p className="text-xs text-gray-500">Create invoices in bulk for multiple orders at once.</p>
            </div>
          </div>
        </div>

        <aside className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h4 className="font-semibold text-gray-800 mb-3">Quick Actions</h4>
          <div className="space-y-3">
            <button onClick={handleBulkCreate} className="w-full px-3 py-2 rounded-lg bg-rossy-pink text-white">
              Bulk Create Invoices
            </button>
            <button
              onClick={() => {
                // example CTA - navigate to premium page or show modal
                toast("Premium export options available (server-side PDF)", { icon: "🔒" });
              }}
              className="w-full px-3 py-2 rounded-lg border"
            >
              Premium: Server PDF export
            </button>
            <div className="mt-3 text-xs text-gray-500">Tip: Use the preview on the right to inspect invoice before printing.</div>
          </div>
        </aside>
      </div>

      {/* Search / Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="relative">
              <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search orders by id, customer or email"
                className="pl-10 pr-3 py-2 border rounded-lg w-72"
              />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="p-2 border rounded-lg">
              <option>All</option>
              <option>Paid</option>
              <option>Unpaid</option>
              <option>Refunded</option>
            </select>

            <button onClick={selectAllVisible} className="px-3 py-2 rounded-lg border">Select all</button>
            <button onClick={clearSelection} className="px-3 py-2 rounded-lg border">Clear</button>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => toast("Export selected invoices (server-side)")} className="px-3 py-2 rounded-lg border">
              Export selected
            </button>
            <div className="text-sm text-gray-500">Showing {filteredOrders.length} orders</div>
          </div>
        </div>
      </div>

      {/* Orders list + Invoice preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Orders list */}
        <div className="lg:col-span-2 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="space-y-3">
            {filteredOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    aria-label={`Select ${o.id}`}
                    checked={selectedOrders.has(o.id)}
                    onChange={() => toggleSelectOrder(o.id)}
                  />
                  <div>
                    <div className="font-medium text-gray-900">{o.id} — {o.customer}</div>
                    <div className="text-xs text-gray-500">{o.email} • {o.date} • {o.status}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleGenerateInvoice(o)}
                    className="px-3 py-1 rounded-lg bg-rossy-pink text-white text-sm"
                  >
                    Generate
                  </button>
                  <button
                    onClick={() => {
                      const inv = generateInvoiceFromOrder(o);
                      // preview without storing
                      setActiveOrder(inv);
                      toast.success("Preview ready");
                    }}
                    className="px-3 py-1 rounded-lg border text-sm"
                  >
                    Preview
                  </button>
                </div>
              </div>
            ))}
            {filteredOrders.length === 0 && <div className="text-center text-gray-500 py-6">No orders found</div>}
          </div>
        </div>

        {/* Invoice preview / detailed breakdown */}
        <aside className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <h4 className="font-semibold text-gray-900">Invoice Preview</h4>
              <div className="text-xs text-gray-500">Detailed billing breakdown</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExportPDF(activeOrder)}
                className="px-3 py-2 rounded-lg border flex items-center gap-2 text-sm"
                title="Export as PDF (browser print)"
              >
                <FaDownload /> Export PDF
              </button>
              <button
                onClick={() => handlePrint(activeOrder)}
                className="px-3 py-2 rounded-lg bg-rossy-pink text-white flex items-center gap-2 text-sm"
                title="Print invoice"
              >
                <FaPrint /> Print
              </button>
            </div>
          </div>

          {!activeOrder ? (
            <div className="text-center text-gray-500 py-8">
              <div className="text-sm">Select an order and click <span className="font-semibold">Generate</span> or <span className="font-semibold">Preview</span> to see invoice details.</div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="border rounded p-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h5 className="font-bold">{activeOrder.customer}</h5>
                    <div className="text-xs text-gray-500">{activeOrder.email}</div>
                    <div className="text-xs text-gray-400 mt-1">Invoice: {activeOrder.id}</div>
                    <div className="text-xs text-gray-400">Order: {activeOrder.orderId}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Date</div>
                    <div className="font-semibold">{activeOrder.date}</div>
                  </div>
                </div>

                <table className="w-full mt-3 text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-600">
                      <th className="pb-2">Item</th>
                      <th className="pb-2 text-right">Qty</th>
                      <th className="pb-2 text-right">Unit</th>
                      <th className="pb-2 text-right">Line</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeOrder.items.map((it, idx) => (
                      <tr key={idx} className="bg-white">
                        <td className="py-2 text-sm">{it.name} <div className="text-xs text-gray-400">{it.sku}</div></td>
                        <td className="py-2 text-right">{it.qty}</td>
                        <td className="py-2 text-right">{formatMoney(it.price)}</td>
                        <td className="py-2 text-right">{formatMoney(it.qty * it.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-3 border-t pt-3 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <div className="text-gray-600">Subtotal</div>
                    <div className="font-medium">{formatMoney(activeOrder.subTotal)}</div>
                  </div>
                  <div className="flex justify-between">
                    <div className="text-gray-600">Discount</div>
                    <div className="font-medium text-red-600">-{formatMoney(activeOrder.discount)}</div>
                  </div>
                  <div className="flex justify-between">
                    <div className="text-gray-600">Shipping</div>
                    <div className="font-medium">{formatMoney(activeOrder.shipping)}</div>
                  </div>
                  <div className="flex justify-between">
                    <div className="text-gray-600">Tax</div>
                    <div className="font-medium">{formatMoney(activeOrder.tax)}</div>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2">
                    <div>Total</div>
                    <div>{formatMoney(activeOrder.total)}</div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    // Share invoice by opening email client with prefilled subject and body including invoice summary
                    const subject = encodeURIComponent(`Invoice ${activeOrder.id} from Rossy Hair`);
                    const body = encodeURIComponent(`Hello ${activeOrder.customer},\n\nPlease find your invoice ${activeOrder.id} for order ${activeOrder.orderId}.\nTotal: ${formatMoney(activeOrder.total)}\n\nThank you,\nRossy Hair`);
                    window.location.href = `mailto:${activeOrder.email}?subject=${subject}&body=${body}`;
                  }}
                  className="px-3 py-2 rounded-lg border text-sm"
                >
                  <FaFileAlt /> Share via Email
                </button>

                <button
                  onClick={() => {
                    // Example: mark invoice as sent (server-side)
                    toast.success("Marked as sent (demo)");
                  }}
                  className="px-3 py-2 rounded-lg bg-rossy-pink text-white text-sm"
                >
                  <FaLock /> Mark Sent
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Demo invoice history */}
      <div className="mt-6 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <h4 className="font-semibold mb-3">Recent Invoices (demo)</h4>
        <div className="space-y-2">
          {invoices.length === 0 && <div className="text-sm text-gray-500">No invoices created yet.</div>}
          {invoices.map((inv) => (
            <div key={inv.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <div>
                <div className="font-medium">{inv.id} — {inv.customer}</div>
                <div className="text-xs text-gray-500">Order {inv.orderId} • {inv.date}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleExportPDF(inv)} className="px-2 py-1 rounded border text-sm"><FaDownload /></button>
                <button onClick={() => handlePrint(inv)} className="px-2 py-1 rounded bg-rossy-pink text-white text-sm"><FaPrint /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <footer className="mt-6 text-xs text-gray-400">
        © 2025 Rossy Hair — Invoice module. For server-side PDF generation and signed invoices, implement a backend PDF endpoint (recommended).
      </footer>
    </div>
  );
};

export default Invoice;
