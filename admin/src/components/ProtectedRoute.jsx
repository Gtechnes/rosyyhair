import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../config";

/**
 * ProtectedRoute
 * - If redux says authenticated -> render children.
 * - Otherwise call /api/auth/me with credentials to verify cookie-based session.
 * - Supports Authorization Bearer token (if present in redux) as fallback.
 *
 * Note: Keep server endpoint /api/auth/me returning { success: true, user: { ... } }
 * for a valid session.
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, token } = useSelector((state) => state.auth || {});
  const location = useLocation();
  const [checking, setChecking] = useState(false);
  const [validated, setValidated] = useState(false);

  useEffect(() => {
    let mounted = true;

    // If redux already says authenticated, no need to verify.
    if (isAuthenticated) {
      setValidated(true);
      return;
    }

    const verifySession = async () => {
      setChecking(true);
      try {
        const config = {
          withCredentials: true,
        };
        if (token) {
          config.headers = { Authorization: `Bearer ${token}` };
        }

        const res = await axios.get(`${serverUrl}/api/auth/me`, config);

        if (!mounted) return;
        if (res?.data?.success) {
          setValidated(true);
        } else {
          setValidated(false);
        }
      } catch (err) {
        // failed to verify session
        setValidated(false);
      } finally {
        if (mounted) setChecking(false);
      }
    };

    verifySession();

    return () => {
      mounted = false;
    };
  }, [isAuthenticated, token]);

  // while verifying, show a simple loader
  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rossy-pink mx-auto" />
          <p className="mt-3 text-sm text-gray-600">Checking session...</p>
        </div>
      </div>
    );
  }

  // if redux or remote check validated -> allow
  if (isAuthenticated || validated) {
    return children;
  }

  // otherwise redirect to login, preserving where user tried to go
  return <Navigate to="/login" state={{ from: location }} replace />;
};

export default ProtectedRoute;
