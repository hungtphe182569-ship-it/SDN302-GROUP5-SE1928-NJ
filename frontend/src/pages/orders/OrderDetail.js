import React, { useState, useEffect } from "react";
import {
  useParams,
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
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
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const STATUS_STEPS = [
  "awaiting_payment",
  "awaiting_shipment",
  "shipped",
  "delivered",
];

const STATUS_CONFIG = {
  pending: { label: "Pending", color: "text-gray-600" },
  awaiting_payment: { label: "Awaiting Payment", color: "text-yellow-600" },
  awaiting_shipment: { label: "Awaiting Shipment", color: "text-blue-600" },
  shipped: { label: "Shipped", color: "text-indigo-600" },
  delivered: { label: "Delivered", color: "text-green-600" },
  cancelled: { label: "Cancelled", color: "text-red-600" },
  returned: { label: "Returned", color: "text-orange-600" },
};

function OrderDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const isSuccess = searchParams.get("success") === "true";

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/login");
      return;
    }
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, authLoading]);

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm("Cancel this order?")) return;
    setCancelling(true);
    try {
      const res = await api.patch(`/orders/${id}/cancel`);
      setOrder(res.data);
    } catch (err) {
      alert(err.response?.data?.message || "Cannot cancel");
    } finally {
      setCancelling(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-3xl mx-auto px-6 py-10 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6" />
          <div className="bg-white rounded-xl h-64 border border-gray-200" />
        </div>
      </div>
    );

  if (!order)
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="text-center py-20 text-gray-400">Order not found</div>
      </div>
    );

  const isBuyer =
    order.buyerId?._id === user?._id || order.buyerId === user?._id;
  const canCancel =
    isBuyer &&
    ["pending", "awaiting_payment", "awaiting_shipment"].includes(order.status);
  const canReview =
    isBuyer && order.status === "delivered" && !order.isReviewed;
  const stepIndex = STATUS_STEPS.indexOf(order.status);
  const isCancelled =
    order.status === "cancelled" || order.status === "returned";

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-6 py-8">
        {/* Success banner */}
        {isSuccess && (
          <div className="bg-green-50 border border-green-300 text-green-700 rounded-xl px-5 py-4 mb-6 flex items-center gap-3">
            <svg
              className="w-6 h-6 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="font-semibold">Order placed successfully!</p>
              <p className="text-sm">
                Thank you for your purchase. We'll notify you when it ships.
              </p>
            </div>
          </div>
        )}

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/my-orders" className="hover:underline text-blue-600">
            My Orders
          </Link>
          <span>/</span>
          <span className="text-gray-700">
            Order #{order._id.slice(-8).toUpperCase()}
          </span>
        </div>

        {/* Status tracker */}
        {!isCancelled && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-4">
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 right-0 top-4 h-0.5 bg-gray-200 z-0" />
              <div
                className="absolute left-0 top-4 h-0.5 bg-blue-500 z-0 transition-all"
                style={{
                  width:
                    stepIndex >= 0
                      ? `${(stepIndex / (STATUS_STEPS.length - 1)) * 100}%`
                      : "0%",
                }}
              />
              {STATUS_STEPS.map((step, i) => {
                const done = i <= stepIndex;
                const labels = {
                  awaiting_payment: "Payment",
                  awaiting_shipment: "Processing",
                  shipped: "Shipped",
                  delivered: "Delivered",
                };
                return (
                  <div
                    key={step}
                    className="flex flex-col items-center gap-2 z-10"
                  >
                    <div
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition ${
                        done
                          ? "bg-blue-600 border-blue-600"
                          : "bg-white border-gray-300"
                      }`}
                    >
                      {done && (
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>
                    <span
                      className={`text-xs font-medium ${done ? "text-blue-600" : "text-gray-400"}`}
                    >
                      {labels[step]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Order card */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-4">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3 bg-gray-50 border-b border-gray-100">
            <div className="text-sm text-gray-500">
              Ordered on{" "}
              <span className="font-medium text-gray-700">
                {formatDate(order.createdAt)}
              </span>
            </div>
            <span
              className={`text-sm font-semibold ${STATUS_CONFIG[order.status]?.color}`}
            >
              {STATUS_CONFIG[order.status]?.label}
            </span>
          </div>

          {/* Product */}
          <div className="flex gap-4 p-5 border-b border-gray-100">
            <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200">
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
            <div className="flex-1">
              <p className="font-semibold text-gray-800">
                {order.listingTitle}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Qty: {order.quantity}
              </p>
              <p className="text-base font-bold text-gray-900 mt-1">
                {formatPrice(order.pricing?.itemPrice)}
              </p>
            </div>
          </div>

          {/* Pricing */}
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Order Summary
            </h3>
            <div className="flex flex-col gap-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Item × {order.quantity}</span>
                <span>{formatPrice(order.pricing?.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{formatPrice(order.pricing?.shippingCost)}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-base border-t border-gray-100 pt-2 mt-1">
                <span>Total</span>
                <span>{formatPrice(order.pricing?.total)}</span>
              </div>
            </div>
          </div>

          {/* Shipping address */}
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              Shipping Address
            </h3>
            <div className="text-sm text-gray-600 leading-relaxed">
              <p className="font-medium text-gray-800">
                {order.shippingAddress?.fullName}
              </p>
              <p>{order.shippingAddress?.street}</p>
              <p>
                {order.shippingAddress?.city}, {order.shippingAddress?.country}
              </p>
              {order.shippingAddress?.phone && (
                <p>{order.shippingAddress.phone}</p>
              )}
            </div>
          </div>

          {/* Payment */}
          <div className="px-5 py-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              Payment
            </h3>
            <p className="text-sm text-gray-600">
              {order.paymentMethod} ·{" "}
              <span
                className={
                  order.paymentStatus === "paid"
                    ? "text-green-600 font-medium"
                    : "text-yellow-600 font-medium"
                }
              >
                {order.paymentMethod === "COD" &&
                order.paymentStatus === "pending"
                  ? "Pay on delivery"
                  : order.paymentStatus}
              </span>
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <Link
            to="/my-orders"
            className="flex-1 text-center border border-gray-300 text-gray-700 hover:bg-gray-50 py-2.5 rounded-full text-sm font-medium transition"
          >
            Back to Orders
          </Link>
          {canReview && (
            <Link
              to={`/review/${order._id}`}
              className="flex-1 text-center bg-blue-600 text-white hover:bg-blue-700 py-2.5 rounded-full text-sm font-semibold transition"
            >
              Write a Review
            </Link>
          )}
          {canCancel && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="flex-1 border border-red-400 text-red-500 hover:bg-red-50 py-2.5 rounded-full text-sm font-medium transition disabled:opacity-50"
            >
              {cancelling ? "Cancelling..." : "Cancel Order"}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default OrderDetail;
