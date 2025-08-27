import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * ScrollToTop
 * - scrolls to top on route change, with a small smooth behavior for modern browsers.
 */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // try smooth scroll, fallback to instant
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
}

export default ScrollToTop;
