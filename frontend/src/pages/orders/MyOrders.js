import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    price,
  );

const formatDate = (date) =>
  new Date(date).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const STATUS_CONFIG = {
  pending: { label: "Pending", color: "bg-gray-100 text-gray-600" },
  awaiting_payment: {
    label: "Awaiting Payment",
    color: "bg-yellow-100 text-yellow-700",
  },
  awaiting_shipment: {
    label: "Awaiting Shipment",
    color: "bg-blue-100 text-blue-700",
  },
  shipped: { label: "Shipped", color: "bg-indigo-100 text-indigo-700" },
  delivered: { label: "Delivered", color: "bg-green-100 text-green-700" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-600" },
  returned: { label: "Returned", color: "bg-orange-100 text-orange-700" },
};

const FILTERS = [
  "All Orders",
  "Awaiting Payment",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function MyOrders() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("All Orders");
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/login");
      return;
    }
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  const fetchOrders = async () => {
    try {
      const res = await api.get("/orders/my");
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    setCancelling(orderId);
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, status: "cancelled" } : o,
        ),
      );
    } catch (err) {
      alert(err.response?.data?.message || "Cannot cancel order");
    } finally {
      setCancelling(null);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (activeFilter === "All Orders") return true;
    if (activeFilter === "Awaiting Payment")
      return o.status === "awaiting_payment";
    if (activeFilter === "Shipped") return o.status === "shipped";
    if (activeFilter === "Delivered") return o.status === "delivered";
    if (activeFilter === "Cancelled") return o.status === "cancelled";
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

        {/* Filter tabs */}
        <div className="flex gap-1 mb-6 bg-white border border-gray-200 rounded-xl p-1 w-fit">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeFilter === f
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex flex-col gap-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl h-32 animate-pulse border border-gray-200"
              />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-4xl mb-3">📦</p>
            <p className="text-lg font-medium text-gray-600">No orders found</p>
            <Link
              to="/listings"
              className="mt-4 inline-block text-blue-600 hover:underline text-sm"
            >
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredOrders.map((order) => {
              const status =
                STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
              const canCancel = ["pending", "awaiting_payment"].includes(
                order.status,
              );
              const canReview =
                order.status === "delivered" && !order.isReviewed;
              
              // Điều kiện để được khiếu nại (có thể tùy chỉnh lại theo logic của bạn)
              // Ví dụ: Không cho khiếu nại nếu đơn đã hủy
              const canDispute = order.status !== "cancelled";

              return (
                <div
                  key={order._id}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-sm transition"
                >
                  {/* Order header */}
                  <div className="flex items-center justify-between px-5 py-3 bg-gray-50 border-b border-gray-100">
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>
                        Order placed:{" "}
                        <span className="font-medium text-gray-700">
                          {formatDate(order.createdAt)}
                        </span>
                      </span>
                      <span>
                        Seller:{" "}
                        <span className="font-medium text-gray-700">
                          {order.sellerId?.username || "seller"}
                        </span>
                      </span>
                      <span>
                        Order ID:{" "}
                        <span className="font-mono text-gray-700">
                          {order._id.slice(-8).toUpperCase()}
                        </span>
                      </span>
                    </div>
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${status.color}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  {/* Order body */}
                  <div className="flex items-center gap-4 px-5 py-4">
                    {/* Image */}
                    <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200">
                      {order.listingImage ? (
                        <img
                          src={order.listingImage}
                          alt={order.listingTitle}
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                          No img
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 line-clamp-2">
                        {order.listingTitle}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Qty: {order.quantity} · {order.paymentMethod}
                      </p>
                      <p className="text-base font-bold text-gray-900 mt-1">
                        {formatPrice(order.pricing?.total)}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <Link
                        to={`/orders/${order._id}`}
                        className="text-center text-sm text-blue-600 border border-blue-600 hover:bg-blue-50 px-4 py-1.5 rounded-full transition"
                      >
                        View details
                      </Link>

                      {/* --- THÊM NÚT KHIẾU NẠI TẠI ĐÂY --- */}
                      {canDispute && (
                        <Link
                          to={`/disputes/create/${order._id}`}
                          className="text-center text-sm text-orange-600 border border-orange-600 hover:bg-orange-50 px-4 py-1.5 rounded-full transition"
                        >
                          Dispute
                        </Link>
                      )}

                      {canReview && (
                        <Link
                          to={`/review/${order._id}`}
                          className="text-center text-sm bg-blue-600 text-white hover:bg-blue-700 px-4 py-1.5 rounded-full transition"
                        >
                          Write review
                        </Link>
                      )}
                      {canCancel && (
                        <button
                          onClick={() => handleCancel(order._id)}
                          disabled={cancelling === order._id}
                          className="text-sm text-red-500 border border-red-300 hover:bg-red-50 px-4 py-1.5 rounded-full transition disabled:opacity-50"
                        >
                          {cancelling === order._id
                            ? "Cancelling..."
                            : "Cancel"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyOrders;