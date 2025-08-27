import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import logo  from "../assets/logo.png";
import { authService } from "../services/authService";
import {
  setLoading,
  setError,
  loginSuccess,
  clearError,
} from "../redux/authSlice";

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value.trim() }));
    if (error) dispatch(clearError());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(setLoading(true));
    dispatch(clearError());

    try {
      // Only allow admin login for admin dashboard
      const response = await authService.adminLogin(formData);

      if (response.success) {
        dispatch(
          loginSuccess({
            token: response.token,
            user: response.user,
          })
        );
        toast.success("Welcome to Rossy Hair Admin!");
        navigate("/");
      } else {
        dispatch(setError(response.message || "Invalid admin credentials"));
        toast.error(response.message || "Invalid admin credentials");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Login failed, try again.";
      dispatch(setError(errorMessage));
      toast.error(errorMessage);
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rossy-pink via-pink-200 to-rossy-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="bg-white p-3 rounded-md shadow-lg inline-block mb-4">
            <img src={logo} alt="Rossy Hair Logo" className="w-20" />
          </div>
          <h1 className="text-3xl font-bold text-rossy-dark mb-2">
            Rossy Hair Admin
          </h1>
          <p className="text-gray-600">Manage wigs, orders & customers</p>
        </div>

        {/* Form */}
        <div className="bg-white/90 p-8 rounded-2xl shadow-xl border border-white/20">
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 block">Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="admin@rossyhair.com"
                className="w-full py-3 px-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rossy-pink"
                required
                value={formData.email}
                onChange={handleInputChange}
                disabled={loading}
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 block">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter admin password"
                  className="w-full py-3 px-4 pr-12 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rossy-pink"
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  disabled={loading}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-rossy-pink text-white py-3 px-6 rounded-xl font-semibold hover:bg-pink-600 transition"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>
          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="text-blue-600 hover:text-blue-800 font-semibold transition-colors duration-200"
              >
                Create Account
              </Link>
            </p>
          </div>

          {/* Additional Elements */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              Secure access • Protected by encryption
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            © 2025 Rossy Hair Admin Dashboard. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
