import { useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import toast from "react-hot-toast";
import { serverUrl } from "../../config";
import logo from "../assets/logo.png";

/**
 * Login
 * - Supports cookie-based session (withCredentials) and token-based fallback.
 * - Parent supplies setToken; if server returns token we store it; else server likely set HttpOnly cookie.
 */
const Login = ({ setToken }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(
        `${serverUrl}/api/auth/admin/login`,
        { email, password },
        { withCredentials: true } // allow cookies to be set by server
      );

      const data = response?.data;
      if (data?.success) {
        // If server returns a token (legacy or for API usage), keep it in redux/memory.
        if (data?.token) {
          setToken(data.token);
        } else {
          // If token isn't provided but login succeeded, server probably set an HttpOnly cookie.
          // You may still want to call /api/auth/me to fetch user details.
          setToken(null);
        }
        toast.success(data?.message || "Signed in");
      } else {
        toast.error(data?.message || "Login failed");
      }
    } catch (error) {
      console.error("Login Error", error);
      toast.error(
        error?.response?.data?.message || "Unable to sign in. Check credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-rose-50 to-rose-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="bg-white p-3 rounded-md shadow-lg inline-block mb-4 transform hover:scale-105 transition-transform duration-300">
            <img src={logo} alt="Rossy Hair Logo" className="w-20" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Rossy Hair Admin</h1>
          <p className="text-gray-600">Secure admin access — manage products & orders</p>
        </div>

        {/* Login Form */}
        <div className="bg-white/90 p-8 rounded-2xl shadow-xl border border-white/20">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 block">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full py-3 px-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rossy-pink focus:border-transparent transition-all duration-200 bg-white"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 block">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="w-full py-3 px-4 pr-12 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rossy-pink focus:border-transparent transition-all duration-200 bg-white"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center hover:bg-gray-100 rounded-r-xl transition-colors duration-200"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <span className="text-gray-600">Hide</span>
                  ) : (
                    <span className="text-gray-600">Show</span>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-rossy-pink text-white py-3 px-6 rounded-xl font-semibold hover:opacity-95 focus:ring-4 focus:ring-rossy-pink/30 transform hover:scale-[1.02] transition-all duration-200 shadow-lg"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Additional Elements */}
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              Secure admin access • Use strong passwords
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">© {new Date().getFullYear()} Rossy Hair. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

Login.propTypes = {
  setToken: PropTypes.func.isRequired,
};

export default Login;
