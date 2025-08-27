import { useState, useEffect, useCallback, useRef } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Container from "../components/Container";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaImage,
  FaSearch,
  FaSync,
} from "react-icons/fa";
import { IoMdClose } from "react-icons/io";

/**
 * Categories (Admin) - Rossy Hair
 *
 * Key notes:
 * - Expects bearer token in state.auth.token
 * - Server endpoints used:
 *    GET   ${VITE_BACKEND_URL}/api/category
 *    POST  ${VITE_BACKEND_URL}/api/category
 *    PUT   ${VITE_BACKEND_URL}/api/category/:id
 *    DELETE${VITE_BACKEND_URL}/api/category/:id
 *
 * Server must enforce RBAC (allow only admin role to access these routes).
 */

const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function sanitizeInput(str = "") {
  // very lightweight sanitization: remove script tags and angle brackets
  return String(str).replace(/<script.*?>.*?<\/script>/gi, "").replace(/[<>]/g, "");
}

const Categories = () => {
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth || {});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: null,
  });
  const [imagePreview, setImagePreview] = useState("");
  const previewObjectUrlRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);

  // Abort controller ref for fetch cancellation
  const fetchAbortRef = useRef(null);

  // ------ Fetch categories (abortable) ------
  const fetchCategories = useCallback(async () => {
    if (!token) {
      toast.error("Not authenticated. Please login.");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      // abort previous
      if (fetchAbortRef.current) fetchAbortRef.current.abort();
      fetchAbortRef.current = new AbortController();

      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/category`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        signal: fetchAbortRef.current.signal,
      });

      if (res.status === 401) {
        toast.error("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      const data = await res.json();
      if (res.ok && data.success) {
        setCategories(Array.isArray(data.categories) ? data.categories : []);
      } else {
        toast.error(data.message || "Failed to fetch categories");
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Fetch categories error:", err);
        toast.error("Failed to fetch categories");
      }
    } finally {
      setLoading(false);
    }
  }, [token, navigate]);

  useEffect(() => {
    fetchCategories();
    // cleanup on unmount
    return () => {
      if (fetchAbortRef.current) fetchAbortRef.current.abort();
    };
  }, [fetchCategories]);

  // Debounce search input for better perf
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // Cleanup created object URL when preview changes / unmount
  useEffect(() => {
    return () => {
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
        previewObjectUrlRef.current = null;
      }
    };
  }, []);

  // Modal: close on ESC
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && showModal) closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showModal]);

  // Handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // sanitize client-side (server should still validate)
    const safeValue = sanitizeInput(value);
    setFormData((prev) => ({ ...prev, [name]: safeValue }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Only JPG, PNG or WEBP images are allowed.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error("Image is too large. Max size is 2MB.");
      return;
    }

    // revoke previous preview object URL
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }

    const objectUrl = URL.createObjectURL(file);
    previewObjectUrlRef.current = objectUrl;
    setImagePreview(objectUrl);
    setFormData((prev) => ({ ...prev, image: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic client-side validation
    if (!formData.name || !formData.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    if (!formData.image && !editingCategory) {
      toast.error("Category image is required");
      return;
    }

    if (!token) {
      toast.error("Not authenticated.");
      navigate("/login");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", sanitizeInput(formData.name.trim()));
      fd.append("description", sanitizeInput(formData.description || ""));
      if (formData.image) fd.append("image", formData.image);

      const url = editingCategory
        ? `${import.meta.env.VITE_BACKEND_URL}/api/category/${editingCategory._id}`
        : `${import.meta.env.VITE_BACKEND_URL}/api/category`;

      const method = editingCategory ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          // NOTE: Do NOT set Content-Type when sending FormData; browser will set boundary
          Accept: "application/json",
        },
        body: fd,
      });

      if (res.status === 401) {
        toast.error("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(editingCategory ? "Category updated" : "Category created");
        await fetchCategories();
        closeModal();
      } else {
        toast.error(data.message || "Failed to save category");
      }
    } catch (err) {
      console.error("Submit category error:", err);
      toast.error("Failed to save category");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (categoryId) => {
    const confirm = window.confirm("Are you sure you want to delete this category?");
    if (!confirm) return;

    if (!token) {
      toast.error("Not authenticated.");
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/category/${categoryId}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.status === 401) {
        toast.error("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Category deleted successfully");
        // optimistic UI: remove from local state immediately
        setCategories((prev) => prev.filter((c) => c._id !== categoryId));
      } else {
        toast.error(data.message || "Failed to delete category");
      }
    } catch (err) {
      console.error("Delete category error:", err);
      toast.error("Failed to delete category");
    }
  };

  const openModal = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name || "",
        description: category.description || "",
        image: null,
      });

      // show existing remote image if present
      setImagePreview(category.image || "");
      // clear any previous object URL ref (since preview is remote)
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
        previewObjectUrlRef.current = null;
      }
    } else {
      setEditingCategory(null);
      setFormData({ name: "", description: "", image: null });
      setImagePreview("");
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
        previewObjectUrlRef.current = null;
      }
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCategory(null);
    setFormData({ name: "", description: "", image: null });
    setImagePreview("");
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }
  };

  // Filter based on debounced search
  const filteredCategories = categories.filter((category) =>
    (category.name || "").toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  return (
    <Container>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Categories</h1>
            <p className="text-gray-600 mt-1">Manage product categories (Rossy Hair)</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchCategories}
              className="flex items-center gap-2 px-4 py-2 bg-rossy-pink text-white rounded-lg hover:opacity-95 transition-colors font-medium"
              title="Refresh Categories"
              disabled={loading}
            >
              <FaSync className="w-4 h-4" />
              Refresh
            </button>

            <button
              onClick={() => openModal()}
              className="flex items-center gap-2 bg-rossy-pink/90 text-white px-4 py-2 rounded-lg hover:opacity-95 transition-colors"
            >
              <FaPlus />
              Add Category
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              aria-label="Search categories"
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rossy-pink focus:border-transparent"
            />
          </div>
        </div>

        {/* Content */}
        {loading ? (
          // ... keep your existing skeleton markup for loading (omitted here for brevity)
          <div className="text-center py-12">Loading categories...</div>
        ) : filteredCategories.length === 0 ? (
          <div className="text-center py-12">
            <FaImage className="mx-auto text-6xl text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              {debouncedSearch ? "No categories found" : "No categories yet"}
            </h3>
            <p className="text-gray-500 mb-6">
              {debouncedSearch ? "Try adjusting your search terms" : "Start by creating your first category"}
            </p>
            {!debouncedSearch && (
              <button onClick={() => openModal()} className="bg-rossy-pink text-white px-6 py-3 rounded-lg hover:opacity-95">
                Create Category
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredCategories.map((category) => (
                      <tr key={category._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <img src={category.image} alt={category.name} className="w-12 h-12 object-cover rounded-lg" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{category.name}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-600 max-w-xs truncate">{category.description || "No description"}</div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => openModal(category)} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100"> <FaEdit /> Edit</button>
                            <button onClick={() => handleDelete(category._id)} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100"> <FaTrash /> Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile cards */}
            <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredCategories.map((category) => (
                <div key={category._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <img src={category.image} alt={category.name} className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{category.name}</h3>
                      {category.description && <p className="text-gray-600 text-sm mt-1 line-clamp-2">{category.description}</p>}
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => openModal(category)} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100"><FaEdit /> Edit</button>
                        <button onClick={() => handleDelete(category._id)} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100"><FaTrash /> Delete</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Modal */}
        {showModal && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeModal();
              }
            }}
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b">
                <h2 className="text-xl font-semibold">{editingCategory ? "Edit Category" : "Add Category"}</h2>
                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600" aria-label="Close modal">
                  <IoMdClose size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4" encType="multipart/form-data">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rossy-pink" placeholder="Enter category name" required />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rossy-pink" placeholder="Enter category description" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category Image {editingCategory ? "(leave empty to keep current)" : "*"}</label>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rossy-pink" />
                  {imagePreview && (
                    <div className="mt-3">
                      <img src={imagePreview} alt="Preview" className="w-32 h-32 object-cover rounded-lg border" />
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={closeModal} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 px-4 py-2 bg-rossy-pink text-white rounded-lg disabled:opacity-50">
                    {submitting ? "Saving..." : editingCategory ? "Update" : "Create"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Container>
  );
};

export default Categories;
