import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getMyListings,
  createListing,
  deleteListing,
  updateListing,
  toggleListing,
} from "../services/sellerService";

export default function SellerListings() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    description: "",
    condition: "new",
    fixedPrice: "",
    totalQuantity: "",
  });
  const [selectedImages, setSelectedImages] = useState([]);

  useEffect(() => {
    loadListings();
  }, []);

  const loadListings = async () => {
    try {
      const res = await getMyListings();
      if (res.data.success) setListings(res.data.data);
    } catch (err) {
      console.error("Error loading listings:", err);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setSelectedImages(e.target.files);
  };

  // Khi bấm nút Sửa (Bút chì) ở dòng sản phẩm
  const handleEditClick = (item) => {
    setIsEditing(true);
    setEditId(item._id);
    setFormData({
      title: item.title || "",
      subtitle: item.subtitle || "",
      description: item.description || "",
      condition: item.condition || "new",
      fixedPrice: item.pricing?.fixedPrice || "",
      totalQuantity: item.totalQuantity || "",
    });
    setShowForm(true); // Tự động mở form lên
    window.scrollTo({ top: 0, behavior: "smooth" }); // Cuộn mượt lên đầu trang để điền form
  };

  // Huỷ bỏ trạng thái sửa, xoá sạch form
  const resetForm = () => {
    setShowForm(false);
    setIsEditing(false);
    setEditId(null);
    setFormData({
      title: "",
      subtitle: "",
      description: "",
      condition: "new",
      fixedPrice: "",
      totalQuantity: "",
    });
    setSelectedImages([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach((key) => data.append(key, formData[key]));
    for (let i = 0; i < selectedImages.length; i++) {
      data.append("images", selectedImages[i]);
    }

    try {
      if (isEditing) {
        // Gọi API cập nhật sản phẩm cũ
        const res = await updateListing(editId, data);
        if (res.data.success) {
          alert("🎉 Product updated successfully!");
          resetForm();
          loadListings();
        }
      } else {
        // Gọi API đăng sản phẩm mới
        const res = await createListing(data);
        if (res.data.success) {
          alert("🎉 Product listed successfully!");
          resetForm();
          loadListings();
        }
      }
    } catch (err) {
      alert("Execution error: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteListing(id);
        loadListings();
      } catch (err) {
        alert("Delete error: " + err.message);
      }
    }
  };
  const handleToggleStatus = async (id) => {
    try {
      const res = await toggleListing(id);
      if (res.data.success) {
        loadListings();
      }
    } catch (err) {
      alert("Error changing status: " + err.message);
    }
  };
  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-slate-900 text-gray-300 flex-shrink-0 border-r border-slate-800 shadow-md">
        {/* CLICKABLE LOGO HEADER TO GO HOME */}
        <div
          onClick={() => navigate("/")}
          className="p-5 border-b border-slate-800 flex items-center gap-3 cursor-pointer hover:bg-slate-800/50 transition-all duration-150 group"
          title="Return to Home"
        >
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-sm group-hover:scale-105 transition-transform">
            S
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-wide group-hover:text-blue-400 transition-colors">
              SELLER HUB
            </h1>
            <p className="text-xs text-emerald-400 font-medium">
              ● Seller Mode
            </p>
          </div>
        </div>

        <nav className="p-4 space-y-1.5 text-sm">
          <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Management
          </p>

          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-150 bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <span className="text-lg">📦</span> Manage Inventory
          </button>

          <button
            onClick={() => navigate("/seller/orders")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-150 hover:bg-slate-800 hover:text-white"
          >
            <span className="text-lg">📋</span> Received Orders
          </button>
          <button
            onClick={() => navigate(`/seller/${user?._id}`)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-150 hover:bg-slate-800 hover:text-white"
          >
            <span className="text-lg">Profile</span>
          </button>
        </nav>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              🧑‍💼 Inventory & Listing Management
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage and track your active products listed on eBay Marketplace.
            </p>
          </div>
          <button
            onClick={() => {
              if (showForm) resetForm();
              else setShowForm(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-5 rounded-md shadow-sm transition duration-200"
          >
            {showForm ? "✖ Close Form" : "➕ Create New Listing"}
          </button>
        </div>

        {/* CREATE / EDIT FORM */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-blue-200 p-6 rounded-xl mb-8 shadow-sm"
          >
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              {isEditing
                ? "📝 Edit Item Information"
                : "✨ Item Details Information"}
            </h3>
            <div className="space-y-4">
              <input
                type="text"
                name="title"
                value={formData.title}
                placeholder="Listing Title"
                onChange={handleInputChange}
                required
                className="w-full border border-gray-300 p-2.5 rounded-md text-sm"
              />
              <input
                type="text"
                name="subtitle"
                value={formData.subtitle}
                placeholder="Subtitle or Short Description"
                onChange={handleInputChange}
                className="w-full border border-gray-300 p-2.5 rounded-md text-sm"
              />
              <textarea
                name="description"
                value={formData.description}
                placeholder="Detailed item description..."
                onChange={handleInputChange}
                className="w-full border border-gray-300 p-2.5 rounded-md text-sm h-24"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Condition
                  </label>
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 p-2.5 rounded-md bg-white text-sm"
                  >
                    <option value="new">Brand New (Sealed)</option>
                    <option value="like_new">Like New (99%)</option>
                    <option value="good">Good Condition</option>
                    <option value="acceptable">Acceptable</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Fixed Price (VND)
                  </label>
                  <input
                    type="number"
                    name="fixedPrice"
                    value={formData.fixedPrice}
                    placeholder="Enter price"
                    onChange={handleInputChange}
                    required
                    className="w-full border border-gray-300 p-2.5 rounded-md text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    name="totalQuantity"
                    value={formData.totalQuantity}
                    placeholder="Stock quantity"
                    onChange={handleInputChange}
                    required
                    className="w-full border border-gray-300 p-2.5 rounded-md text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                  Upload Images{" "}
                  {isEditing && "(Optional - Leave empty to keep old photos)"}
                </label>
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  accept="image/*"
                  className="block w-full text-sm text-gray-500"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-md shadow-sm transition"
                >
                  {isEditing ? "Save Changes" : "Publish Listing"}
                </button>
                {isEditing && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 px-5 rounded-md transition"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>
        )}

        {/* INVENTORY TABLE */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
                <th className="p-4">Image</th>
                <th className="p-4">Product details</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-600">
              {listings.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-gray-400">
                    No products available.
                  </td>
                </tr>
              ) : (
                listings.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="p-4">
                      <img
                        src={
                          item.images?.[0] || "https://via.placeholder.com/60"
                        }
                        className="w-14 h-14 object-cover rounded border shadow-sm"
                        alt="product"
                      />
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-gray-800">
                        {item.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {item.subtitle}
                      </p>
                    </td>
                    <td className="p-4 font-bold text-gray-900">
                      {item.pricing?.fixedPrice?.toLocaleString()} VND
                    </td>
                    <td className="p-4 font-medium">
                      {item.totalQuantity} units
                    </td>

                    {/* 🔥 ĐÃ THAY NÚT CHỮ THÀNH ICON EDIT (BÚT CHÌ) & DELETE (THÙNG RÁC) */}
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${item.status === "active" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-gray-100 text-gray-500 border border-gray-300"}`}
                      >
                        {item.status === "active" ? "🟢 Active" : "⚫ Hidden"}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() =>
                            handleToggleStatus(item._id, item.status)
                          }
                          className={`p-2 border rounded-md transition-all shadow-sm ${item.status === "active" ? "text-amber-600 border-amber-100 bg-amber-50/30 hover:bg-amber-600 hover:text-white" : "text-slate-500 border-slate-200 bg-slate-100 hover:bg-slate-600 hover:text-white"}`}
                          title={
                            item.status === "active" ? "Hide Item" : "Show Item"
                          }
                        >
                          {item.status === "active" ? "👁️" : "🙈"}
                        </button>
                        {/* Nút Sửa */}
                        <button
                          onClick={() => handleEditClick(item)}
                          className="p-2 text-blue-600 border border-blue-100 rounded-md bg-blue-50/30 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                          title="Edit Product"
                        >
                          ✏️
                        </button>
                        {/* Nút Xoá */}
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-2 text-red-600 border border-red-100 rounded-md bg-red-50/30 hover:bg-red-600 hover:text-white transition-all shadow-sm"
                          title="Delete Product"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
