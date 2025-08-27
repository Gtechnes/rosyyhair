// src/pages/RegisterPage.jsx
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import  logo  from "../assets/logo.png";
import { authService } from "../services/authService";
import { setLoading, setError, clearError } from "../redux/authSlice";

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) dispatch(clearError());
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      dispatch(setError("Passwords do not match"));
      return false;
    }
    if (formData.password.length < 8) {
      dispatch(setError("Password must be at least 8 characters long"));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    if (!validateForm()) return;

    dispatch(setLoading(true));
    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      };
      const response = await authService.userRegister(userData);

      if (response?.success) {
        toast.success(response.message || "Registration successful!");
        navigate("/login");
      } else {
        dispatch(setError(response?.message || "Registration failed"));
        toast.error(response?.message || "Registration failed");
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || err.message || "Registration failed";
      dispatch(setError(errorMessage));
      toast.error(errorMessage);
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rossy-pink via-pink-200 to-rossy-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-4">
          <div className="bg-white p-3 rounded-md shadow-lg inline-block transform hover:scale-105 transition-transform duration-300">
            <img src={logo} alt="Rossy Hair" className="w-20" />
          </div>
          <h1 className="text-3xl font-bold text-rossy-dark mb-2">Create Account</h1>
          <p className="text-gray-600">Join Rossy Hair — manage admin access</p>
        </div>

        <div className="bg-white/90 p-8 rounded-2xl shadow-xl border border-white/20">
          {error && (
            <div className="mb-3 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" autoComplete="on">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 block">Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                className="w-full py-3 px-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rossy-pink"
                required
                value={formData.name}
                onChange={handleInputChange}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 block">Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                className="w-full py-3 px-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rossy-pink"
                required
                value={formData.email}
                onChange={handleInputChange}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 block">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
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
              <p className="text-xs text-gray-500">Password must be at least 8 characters long</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 block">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  className="w-full py-3 px-4 pr-12 border border-gray-200 rounded-xl focus:ring-2 focus:ring-rossy-pink"
                  required
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  disabled={loading}
                >
                  {showConfirmPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-rossy-pink text-white py-3 px-6 rounded-xl font-semibold hover:bg-pink-600 transition"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <Link to="/login" className="text-rossy-dark font-semibold">
                Sign In
              </Link>
            </p>
          </div>
          {/* Additional Elements */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              By creating an account, you agree to our Terms of Service
            </p>
          </div>
        </div>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">© 2025 Rossy Hair Admin. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
