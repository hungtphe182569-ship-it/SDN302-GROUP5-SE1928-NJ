import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const formatPrice = (price = 0) =>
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
    label: "Awaiting payment",
    color: "bg-yellow-100 text-yellow-700",
  },
  awaiting_shipment: {
    label: "Awaiting shipment",
    color: "bg-blue-100 text-blue-700",
  },
  shipped: { label: "Shipped", color: "bg-indigo-100 text-indigo-700" },
  delivered: { label: "Delivered", color: "bg-green-100 text-green-700" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-600" },
  returned: { label: "Returned", color: "bg-orange-100 text-orange-700" },
};

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Awaiting payment", value: "awaiting_payment" },
  { label: "In transit", value: "in_transit" },
  { label: "Delivered", value: "delivered" },
  { label: "Awaiting feedback", value: "awaiting_feedback" },
  { label: "Cancelled", value: "cancelled" },
];

const getDeliveryCopy = (status) => {
  if (status === "delivered") return "Delivered";
  if (status === "shipped") return "On the way";
  if (status === "awaiting_shipment") return "Seller is preparing your order";
  if (status === "awaiting_payment") return "Payment required";
  if (status === "cancelled") return "Order cancelled";
  if (status === "returned") return "Return started";
  return "Order placed";
};

function MyOrders() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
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
        prev.map((order) =>
          order._id === orderId ? { ...order, status: "cancelled" } : order,
        ),
      );
    } catch (err) {
      alert(err.response?.data?.message || "Cannot cancel order");
    } finally {
      setCancelling(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "in_transit") {
      return ["awaiting_shipment", "shipped"].includes(order.status);
    }
    if (activeFilter === "awaiting_feedback") {
      return order.status === "delivered" && !order.isReviewed;
    }
    if (activeFilter === "cancelled") {
      return ["cancelled", "returned"].includes(order.status);
    }
    return order.status === activeFilter;
  });

  const awaitingFeedbackCount = orders.filter(
    (order) => order.status === "delivered" && !order.isReviewed,
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-start justify-between gap-6 mb-6">
          <div>
            <p className="text-xs text-gray-500 mb-1">My eBay</p>
            <h1 className="text-2xl font-bold text-gray-900">
              Purchase history
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Track items you've bought and leave feedback after delivery.
            </p>
          </div>
          {awaitingFeedbackCount > 0 && (
            <button
              onClick={() => setActiveFilter("awaiting_feedback")}
              className="hidden sm:inline-flex items-center gap-2 border border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-full text-sm font-semibold transition"
            >
              {awaitingFeedbackCount} awaiting feedback
            </button>
          )}
        </div>

        <div className="flex gap-1 mb-6 bg-white border border-gray-200 rounded-full p-1 w-fit max-w-full overflow-x-auto">
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                activeFilter === filter.value
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex flex-col gap-4">
            {[...Array(3)].map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-xl h-36 animate-pulse border border-gray-200"
              />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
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
              const listingId = order.listingId?._id || order.listingId;
              const image = order.listingImage || order.listingId?.images?.[0];
              const canCancel = [
                "pending",
                "awaiting_payment",
                "awaiting_shipment",
              ].includes(order.status);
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
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-5 py-3 bg-gray-50 border-b border-gray-100">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                      <span className="uppercase tracking-wide">
                        Ordered {formatDate(order.createdAt)}
                      </span>
                      <span>Order #{order._id.slice(-8).toUpperCase()}</span>
                      <span>Seller {order.sellerId?.username || "seller"}</span>
                    </div>
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${status.color}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center gap-4 px-5 py-4">
                    <Link
                      to={`/listing/${listingId}`}
                      className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={order.listingTitle}
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                          No image
                        </div>
                      )}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 mb-1">
                        {getDeliveryCopy(order.status)}
                      </p>
                      <Link
                        to={`/listing/${listingId}`}
                        className="text-sm font-medium text-gray-800 line-clamp-2 hover:text-blue-600 hover:underline"
                      >
                        {order.listingTitle}
                      </Link>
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
                          className="text-center text-sm bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-full font-semibold transition"
                        >
                          Leave feedback
                        </Link>
                      )}
                      {order.status === "delivered" && order.isReviewed && (
                        <span className="text-center text-sm bg-green-50 text-green-700 border border-green-100 px-4 py-2 rounded-full font-semibold">
                          Feedback left
                        </span>
                      )}
                      <Link
                        to={`/orders/${order._id}`}
                        className="text-center text-sm text-blue-600 border border-blue-600 hover:bg-blue-50 px-4 py-2 rounded-full transition"
                      >
                        View details
                      </Link>
                      {canCancel && (
                        <button
                          onClick={() => handleCancel(order._id)}
                          disabled={cancelling === order._id}
                          className="text-sm text-red-500 border border-red-300 hover:bg-red-50 px-4 py-2 rounded-full transition disabled:opacity-50"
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