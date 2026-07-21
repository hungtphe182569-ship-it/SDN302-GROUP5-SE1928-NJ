import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMyOrders, updateOrderStatus } from "../services/sellerService";
import { useAuth } from "../context/AuthContext";

export default function SellerOrders() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const res = await getMyOrders();
      if (res.data.success) setOrders(res.data.data);
    } catch (err) {
      console.error("Error fetching seller orders:", err);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await updateOrderStatus(orderId, newStatus);
      if (res.data.success) {
        alert("✅ Order status updated successfully!");
        loadOrders();
      }
    } catch (err) {
      alert("Update error: " + err.message);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-slate-900 text-gray-300 flex-shrink-0 border-r border-slate-800 shadow-md">
        {/* 🔥 CLICKABLE LOGO HEADER TO GO HOME */}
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

          <button
            onClick={() => navigate("/seller/listings")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-150 hover:bg-slate-800 hover:text-white"
          >
            <span className="text-lg">📦</span> Manage Inventory
          </button>

          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-150 bg-blue-600 text-white shadow-lg shadow-blue-600/20">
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
        <div className="mb-8 pb-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">
            📋 Received Orders Hub
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Track customer purchase history and dispatch package shipment
            statuses.
          </p>
        </div>

        {/* RECEIVED ORDERS TABLE */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
                <th className="p-4">Order ID</th>
                <th className="p-4">Item ordered</th>
                <th className="p-4">Total payout</th>
                <th className="p-4">Shipping address</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-600">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-gray-400">
                    No orders received yet.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order._id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="p-4 text-xs font-mono text-gray-400">
                      {order._id}
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-gray-800">
                        {order.listingTitle}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Quantity: x{order.quantity}
                      </p>
                    </td>
                    <td className="p-4 font-bold text-red-600">
                      {order.pricing?.total?.toLocaleString()} VND
                    </td>
                    <td className="p-4 text-xs">
                      <p className="font-semibold text-gray-700">
                        {order.shippingAddress?.fullName}
                      </p>
                      <p className="text-gray-400 mt-0.5">
                        {order.shippingAddress?.street},{" "}
                        {order.shippingAddress?.city}
                      </p>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full ${
                          order.status === "delivered"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {order.status?.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order._id, e.target.value)
                        }
                        className="border border-gray-300 p-1.5 rounded-md text-xs bg-white focus:outline-blue-500 font-medium text-gray-700"
                      >
                        <option value="awaiting_shipment">
                          Awaiting Shipment
                        </option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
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
