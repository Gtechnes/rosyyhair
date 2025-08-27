import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import PropTypes from "prop-types";
import axios from "axios";
import Title from "../components/ui/title";
import SkeletonLoader from "../components/SkeletonLoader";
import { serverUrl } from "../../config";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

/**
 * Dashboard Home (Admin) - Rossy Hair
 *
 * Expects server route: GET ${serverUrl}/api/dashboard/stats
 * Response shape (recommended):
 * {
 *   success: true,
 *   stats: {
 *     totalProducts: number,
 *     totalOrders: number,
 *     totalUsers: number,
 *     totalRevenue: number,
 *     recentOrders: Array,
 *     topProducts: Array
 *   }
 * }
 *
 * Server must enforce RBAC: only admin roles allowed to call this endpoint.
 */

const initialStats = {
  totalProducts: 0,
  totalOrders: 0,
  totalUsers: 0,
  totalRevenue: 0,
  recentOrders: [],
  topProducts: [],
};

const StatCard = ({ title, value, icon, color, change, changeType }) => (
  <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-600 text-sm font-medium mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-800">{value}</p>
        {change && (
          <div
            className={`flex items-center mt-2 text-sm ${
              changeType === "positive" ? "text-green-600" : "text-red-600"
            }`}
          >
            <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d={
                  changeType === "positive"
                    ? "M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L10 4.414 4.707 9.707a1 1 0 01-1.414 0z"
                    : "M16.707 10.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 111.414-1.414L10 15.586l5.293-5.293a1 1 0 011.414 0z"
                }
                clipRule="evenodd"
              />
            </svg>
            {change}
          </div>
        )}
      </div>
      <div className={`p-4 rounded-2xl ${color}`}>{icon}</div>
    </div>
  </div>
);

StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.element.isRequired,
  color: PropTypes.string.isRequired,
  change: PropTypes.string,
  changeType: PropTypes.oneOf(["positive", "negative"]),
};

const Home = () => {
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth || {});
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // mountedRef prevents setState after unmount
  const mountedRef = useRef(true);
  // controllerRef stores AbortController for cleanup/cancel
  const controllerRef = useRef(null);

  // axios instance memoized for consistent timeout and baseURL
  const axiosInstance = useMemo(() => {
    return axios.create({
      baseURL: serverUrl,
      timeout: 12_000,
      headers: {
        Accept: "application/json",
      },
    });
  }, []);

  const handleUnauthorized = useCallback(() => {
    toast.error("Session expired. Please sign in again.");
    // logout flow should be handled globally; redirect to login
    navigate("/login");
  }, [navigate]);

  const fetchStatistics = useCallback(async () => {
    if (!token) {
      setError("Not authenticated. Please sign in.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // abort previous
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
    controllerRef.current = new AbortController();

    try {
      const res = await axiosInstance.get("/api/dashboard/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: controllerRef.current.signal,
      });

      // normalize response
      const data = res.data || {};
      if (res.status === 401 || data.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch stats");
      }

      const serverStats = data.stats || {};
      if (!mountedRef.current) return;

      setStats({
        totalProducts: Number(serverStats.totalProducts || 0),
        totalOrders: Number(serverStats.totalOrders || 0),
        totalUsers: Number(serverStats.totalUsers || 0),
        totalRevenue: Number(serverStats.totalRevenue || 0),
        recentOrders: Array.isArray(serverStats.recentOrders) ? serverStats.recentOrders : [],
        topProducts: Array.isArray(serverStats.topProducts) ? serverStats.topProducts : [],
      });
      setLoading(false);
    } catch (err) {
      if (axios.isCancel(err) || err.name === "CanceledError") {
        // noop on cancel
        return;
      }
      console.error("Error fetching statistics:", err);
      if (!mountedRef.current) return;
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(err.message || "Failed to load dashboard data");
      setLoading(false);
    }
  }, [axiosInstance, token, handleUnauthorized]);

  useEffect(() => {
    mountedRef.current = true;
    fetchStatistics();
    return () => {
      mountedRef.current = false;
      if (controllerRef.current) controllerRef.current.abort();
    };
  }, [fetchStatistics]);

  const formatCurrency = (amount) => {
    // use en-NG / NGN if you charge in Naira; change currency code as needed
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(amount || 0));
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "Invalid date";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  if (loading) {
    return <SkeletonLoader type="dashboard" />;
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <Title>Dashboard Overview</Title>
          <p className="text-gray-600 mt-2">
            Welcome back! Here&apos;s what&apos;s happening with your store today.
          </p>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-red-800 mb-2">Unable to Load Dashboard Data</h3>
          <p className="text-red-600 mb-4">{error}</p>
          <button onClick={fetchStatistics} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Title>Dashboard Overview</Title>
        <p className="text-gray-600 mt-2">Welcome back! Here&apos;s what&apos;s happening with your store today.</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Products"
          value={stats.totalProducts.toLocaleString()}
          change="+12%"
          changeType="positive"
          color="bg-blue-100"
          icon={
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
        />

        <StatCard
          title="Total Orders"
          value={stats.totalOrders.toLocaleString()}
          change="+8%"
          changeType="positive"
          color="bg-green-100"
          icon={
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />

        <StatCard
          title="Total Users"
          value={stats.totalUsers.toLocaleString()}
          change="+15%"
          changeType="positive"
          color="bg-purple-100"
          icon={
            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          }
        />

        <StatCard
          title="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          change="+23%"
          changeType="positive"
          color="bg-orange-100"
          icon={
            <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          }
        />
      </div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800">Recent Orders</h3>
            <button
              onClick={() => navigate("/orders")}
              className="text-rossy-pink hover:text-rossy-pink/80 text-sm font-medium"
            >
              View All
            </button>
          </div>

          <div className="space-y-4">
            {stats.recentOrders.length > 0 ? (
              stats.recentOrders.map((order, index) => (
                <div key={order._id || index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div>
                    <p className="font-semibold text-gray-800">Order #{(order._id || "N/A").toString().slice(-8)}</p>
                    <p className="text-sm text-gray-600">{order.userId?.name || order.address?.firstName || "Customer"}</p>
                    <p className="text-xs text-gray-500">{formatDate(order.date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{formatCurrency(order.amount || 0)}</p>
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded-full ${
                        order.status === "delivered"
                          ? "bg-green-100 text-green-800"
                          : order.status === "shipped"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {order.status || "pending"}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No recent orders</p>
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800">Popular Products</h3>
            <button onClick={() => navigate("/list")} className="text-rossy-pink hover:text-rossy-pink/80 text-sm font-medium">
              View All
            </button>
          </div>

          <div className="space-y-4">
            {stats.topProducts.length > 0 ? (
              stats.topProducts.map((product, index) => (
                <div key={product._id || index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="w-12 h-12 bg-gradient-to-br from-rossy-pink to-purple-500 rounded-xl flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{product.name || "Product Name"}</p>
                    <p className="text-sm text-gray-600">{product.category || "Category"}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-800">{formatCurrency(product.price || 0)}</p>
                    <p className="text-sm text-gray-600">Stock: {product.stock || 0}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No products available</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-rossy-pink to-rossy-dark rounded-2xl p-8 text-white">
        <h3 className="text-2xl font-bold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button onClick={() => navigate("/add")} className="bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all duration-300 rounded-xl p-4 text-left">
            <div className="flex items-center space-x-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span className="font-semibold">Add New Product</span>
            </div>
          </button>

          <button onClick={() => navigate("/orders")} className="bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all duration-300 rounded-xl p-4 text-left">
            <div className="flex items-center space-x-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span className="font-semibold">View Orders</span>
            </div>
          </button>

          <button onClick={() => navigate("/users")} className="bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all duration-300 rounded-xl p-4 text-left">
            <div className="flex items-center space-x-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="font-semibold">Manage Users</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
