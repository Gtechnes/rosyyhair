// src/components/Inventory.jsx
import React from "react";
import { FaBoxes, FaExclamationTriangle, FaCheckCircle } from "react-icons/fa";
import { MdOutlineInventory, MdLowPriority } from "react-icons/md";
import toast from "react-hot-toast";

/**
 * Inventory component for Rossy Hair admin.
 *
 * Props:
 *  - inventoryStats: [{ title, value, icon, color }]
 *  - lowStockItems: [{ name, stock, threshold }]
 *
 * If you don't pass props, sensible demo wig-focused defaults are used.
 */
const Inventory = ({
  inventoryStats = null,
  lowStockItems = null,
}) => {
  // Tailwind-safe color classes mapping (avoid template strings with tailwind)
  const colorMap = {
    blue: "bg-blue-100 text-blue-600",
    yellow: "bg-yellow-100 text-yellow-600",
    red: "bg-red-100 text-red-600",
    green: "bg-green-100 text-green-600",
    pink: "bg-rossy-pink/10 text-rossy-pink", // rossy brand accent
    gray: "bg-gray-100 text-gray-600",
  };

  // sensible defaults tailored to a wig store (Rossy Hair)
  const defaultStats = [
    {
      title: "Total Products",
      value: "156",
      icon: <FaBoxes className="w-6 h-6" aria-hidden="true" />,
      color: "pink",
    },
    {
      title: "Low Stock Items",
      value: "12",
      icon: <FaExclamationTriangle className="w-6 h-6" aria-hidden="true" />,
      color: "yellow",
    },
    {
      title: "Out of Stock",
      value: "3",
      icon: <MdLowPriority className="w-6 h-6" aria-hidden="true" />,
      color: "red",
    },
    {
      title: "In Stock",
      value: "141",
      icon: <FaCheckCircle className="w-6 h-6" aria-hidden="true" />,
      color: "green",
    },
  ];

  const defaultLowStock = [
    {
      name: "Body Wave Lace Front — 18in (150%)",
      stock: 5,
      threshold: 10,
    },
    {
      name: "Deep Wave Full Lace — 22in (180%)",
      stock: 2,
      threshold: 5,
    },
    {
      name: "Straight Glueless — 14in (130%)",
      stock: 8,
      threshold: 15,
    },
    {
      name: "Kinky Curly Closure — 12in",
      stock: 3,
      threshold: 10,
    },
  ];

  const stats = inventoryStats ?? defaultStats;
  const lowItems = lowStockItems ?? defaultLowStock;

  // Action handlers (wire these to your API / modal flows)
  const updateInventory = () => {
    // Example: open a modal or navigate to inventory update page
    // Implement your API call/flow here
    toast.success("Update inventory action triggered");
  };

  const bulkImport = () => {
    // Example: open file picker / upload CSV or XLSX to backend endpoint
    toast.success("Bulk import action triggered");
  };

  const stockAudit = () => {
    // Example: run audit job or route to audit page
    toast.success("Stock audit action triggered");
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Inventory Management
        </h1>
        <p className="text-gray-600">Monitor and manage Rossy Hair inventory</p>
      </div>

      {/* Inventory Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const colorClass = colorMap[stat.color] ?? colorMap.gray;
          return (
            <div
              key={index}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
              role="region"
              aria-labelledby={`stat-${index}`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`p-3 rounded-lg inline-flex items-center justify-center ${colorClass}`}
                  aria-hidden="true"
                >
                  {stat.icon}
                </div>
                <div>
                  <h3
                    id={`stat-${index}`}
                    className="text-2xl font-bold text-gray-900"
                  >
                    {stat.value}
                  </h3>
                  <p className="text-gray-600 text-sm">{stat.title}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Low Stock Alert */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <FaExclamationTriangle className="text-yellow-500 w-5 h-5" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-gray-900">Low Stock Alert</h3>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {lowItems.map((item, index) => {
              // low if stock <= threshold
              const isCritical = item.stock <= Math.ceil(item.threshold * 0.25);
              return (
                <div
                  key={index}
                  className={`flex items-center justify-between p-4 rounded-lg ${
                    isCritical ? "bg-red-50" : "bg-yellow-50"
                  }`}
                >
                  <div>
                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                    <p className="text-sm text-gray-600">
                      Threshold: {item.threshold} units
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-lg font-bold ${
                        isCritical ? "text-red-600" : "text-yellow-600"
                      }`}
                    >
                      {item.stock}
                    </span>
                    <p className="text-sm text-gray-600">units left</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={updateInventory}
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-rossy-pink hover:bg-rossy-pink/10 transition-colors flex flex-col items-center"
              aria-label="Update Inventory"
              type="button"
            >
              <MdOutlineInventory className="text-2xl text-gray-500 mb-2" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-600 text-center">
                Update Inventory
              </p>
            </button>

            <button
              onClick={bulkImport}
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors flex flex-col items-center"
              aria-label="Bulk Import"
              type="button"
            >
              <FaBoxes className="text-2xl text-gray-500 mb-2" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-600">Bulk Import</p>
            </button>

            <button
              onClick={stockAudit}
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-rossy-pink hover:bg-rossy-pink/10 transition-colors flex flex-col items-center"
              aria-label="Stock Audit"
              type="button"
            >
              <FaCheckCircle className="text-2xl text-gray-500 mb-2" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-600">Stock Audit</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
