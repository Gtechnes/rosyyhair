import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import Container from "../components/Container";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaImage,
  FaSearch,
  FaExternalLinkAlt,
  FaSync,
} from "react-icons/fa";
import { IoMdClose } from "react-icons/io";
import axios from "axios";
import { serverUrl } from "../../config";

const Brands = () => {
  const { token } = useSelector((state) => state.auth || {});
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    website: "",
    image: null,
  });
  const [imagePreview, setImagePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const axiosConfig = {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    withCredentials: true,
  };

  // Fetch brands
  const fetchBrands = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${serverUrl}/api/brand`, axiosConfig);
      const data = res?.data;
      if (data?.success) {
        setBrands(data.brands || []);
      } else {
        toast.error(data?.message || "Failed to fetch brands");
      }
    } catch (error) {
      console.error("Fetch brands error:", error);
      toast.error("Failed to fetch brands");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle image upload & preview
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // revoke old preview if local object
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setFormData((prev) => ({ ...prev, image: file }));
    setImagePreview(URL.createObjectURL(file));
  };

  // Handle form submission (create/update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Brand name is required");
      return;
    }

    if (!formData.image && !editingBrand) {
      toast.error("Brand image is required");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", formData.name.trim());
      fd.append("description", (formData.description || "").trim());
      fd.append("website", (formData.website || "").trim());
      if (formData.image) fd.append("image", formData.image);

      const url = editingBrand ? `${serverUrl}/api/brand/${editingBrand._id}` : `${serverUrl}/api/brand`;
      const method = editingBrand ? "put" : "post";

      const res = await axios({
        method,
        url,
        data: fd,
        ...axiosConfig,
        headers: {
          ...(axiosConfig.headers || {}),
          "Content-Type": "multipart/form-data",
        },
      });

      const data = res?.data;
      if (data?.success) {
        toast.success(editingBrand ? "Brand updated" : "Brand created");
        fetchBrands();
        closeModal();
      } else {
        toast.error(data?.message || "Failed to save brand");
      }
    } catch (error) {
      console.error("Submit brand error:", error);
      toast.error("Failed to save brand");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete brand
  const handleDelete = async (brandId) => {
    if (!window.confirm("Are you sure you want to delete this brand?")) return;

    try {
      const res = await axios.delete(`${serverUrl}/api/brand/${brandId}`, axiosConfig);
      const data = res?.data;
      if (data?.success) {
        toast.success("Brand deleted successfully");
        fetchBrands();
      } else {
        toast.error(data?.message || "Failed to delete brand");
      }
    } catch (error) {
      console.error("Delete brand error:", error);
      toast.error("Failed to delete brand");
    }
  };

  // Open modal for create/edit
  const openModal = (brand = null) => {
    if (brand) {
      setEditingBrand(brand);
      setFormData({
        name: brand.name,
        description: brand.description || "",
        website: brand.website || "",
        image: null,
      });
      setImagePreview(brand.image || "");
    } else {
      setEditingBrand(null);
      setFormData({ name: "", description: "", website: "", image: null });
      setImagePreview("");
    }
    setShowModal(true);
  };

  // Close modal and cleanup preview
  const closeModal = () => {
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setShowModal(false);
    setEditingBrand(null);
    setFormData({ name: "", description: "", website: "", image: null });
    setImagePreview("");
  };

  // Filter brands based on search
  const filteredBrands = brands.filter((brand) => brand.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <Container>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Brands</h1>
            <p className="text-gray-600 mt-1">Manage product brands for Rossy Hair</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={fetchBrands} className="flex items-center gap-2 px-4 py-2 bg-rossy-pink text-white rounded-lg hover:opacity-95 transition-colors font-medium" title="Refresh Brands">
              <FaSync className="w-4 h-4" />
              Refresh
            </button>
            <button onClick={() => openModal()} className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors">
              <FaPlus />
              Add Brand
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search brands..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rossy-pink focus:border-transparent" />
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <>
            {/* Skeleton for table view on large screens */}
            <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Logo</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Brand Name</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Website</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {[...Array(8)].map((_, index) => (
                      <tr key={index} className="animate-pulse">
                        <td className="px-6 py-4 whitespace-nowrap"><div className="w-12 h-12 bg-gray-200 rounded-lg"></div></td>
                        <td className="px-6 py-4 whitespace-nowrap"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
                        <td className="px-6 py-4 whitespace-nowrap"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
                        <td className="px-6 py-4 whitespace-nowrap"><div className="flex gap-2"><div className="h-8 bg-gray-200 rounded w-16"></div><div className="h-8 bg-gray-200 rounded w-16"></div></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* mobile skeleton */}
            <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden animate-pulse">
                  <div className="w-full h-48 bg-gray-200"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="flex gap-2"><div className="h-8 bg-gray-200 rounded w-16"></div><div className="h-8 bg-gray-200 rounded w-16"></div></div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : filteredBrands.length === 0 ? (
          <div className="text-center py-12">
            <FaImage className="mx-auto text-6xl text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">{searchTerm ? "No brands found" : "No brands yet"}</h3>
            <p className="text-gray-500 mb-6">{searchTerm ? "Try adjusting your search terms" : "Start by creating your first brand"}</p>
            {!searchTerm && <button onClick={() => openModal()} className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors">Create Brand</button>}
          </div>
        ) : (
          <>
            {/* Table view */}
            <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Logo</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Brand Name</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Website</th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredBrands.map((brand) => (
                      <tr key={brand._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap"><img src={brand.image} alt={brand.name} className="w-12 h-12 object-cover rounded-lg border border-gray-200" /></td>
                        <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-medium text-gray-900">{brand.name}</div></td>
                        <td className="px-6 py-4"><div className="text-sm text-gray-600 max-w-xs truncate">{brand.description || "No description"}</div></td>
                        <td className="px-6 py-4 whitespace-nowrap">{brand.website ? <a href={brand.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-600 text-sm hover:underline"><FaExternalLinkAlt className="text-xs" />Visit</a> : <span className="text-sm text-gray-400">No website</span>}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex gap-2">
                            <button onClick={() => openModal(brand)} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-rossy-pink/10 text-rossy-pink rounded-md hover:bg-rossy-pink/20 transition-colors"><FaEdit className="text-xs" />Edit</button>
                            <button onClick={() => handleDelete(brand._id)} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors"><FaTrash className="text-xs" />Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Card view mobile */}
            <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-6">
              {filteredBrands.map((brand) => (
                <div key={brand._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="relative"><img src={brand.image} alt={brand.name} className="w-full h-48 object-cover" /></div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1">{brand.name}</h3>
                    {brand.description && <p className="text-gray-600 text-sm mb-2 line-clamp-2">{brand.description}</p>}
                    {brand.website && <a href={brand.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-600 text-sm mb-3 hover:underline"><FaExternalLinkAlt />Visit Website</a>}
                    <div className="flex gap-2">
                      <button onClick={() => openModal(brand)} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-rossy-pink/10 text-rossy-pink rounded hover:bg-rossy-pink/20 transition-colors"><FaEdit />Edit</button>
                      <button onClick={() => handleDelete(brand._id)} className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"><FaTrash />Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
            <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b">
                <h2 className="text-xl font-semibold">{editingBrand ? "Edit Brand" : "Add Brand"}</h2>
                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600"><IoMdClose size={24} /></button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Brand Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rossy-pink focus:border-transparent" placeholder="Enter brand name" required />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rossy-pink focus:border-transparent" placeholder="Enter brand description" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Website URL</label>
                  <input type="url" name="website" value={formData.website} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rossy-pink focus:border-transparent" placeholder="https://brand-website.com" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Brand Logo {editingBrand ? "(leave empty to keep existing)" : "*"}</label>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rossy-pink focus:border-transparent" />
                  {imagePreview && (
                    <div className="mt-3">
                      <img src={imagePreview} alt="Preview" className="w-32 h-32 object-cover rounded-lg border" />
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={closeModal} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50">
                    {submitting ? "Saving..." : editingBrand ? "Update" : "Create"}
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

export default Brands;
