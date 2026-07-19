import React, { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import shoesImg from "../assets/images/shoes.png";

function Sell() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (user?.role === "seller") navigate("/seller/listings");
  }, [user, loading, navigate]);

  if (loading) return null;

  const handleListItem = () => {
    if (!user) navigate("/login");
    else if (user.role === "seller") navigate("/seller/listings");
    else navigate("/register");
  };

  return (
    <div className="min-h-screen bg-white">
      {/* ===== SELL NAVBAR ===== */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-screen-xl mx-auto px-6 py-3 flex items-center justify-between">
          {/* Left: Logo + Selling title */}
          <div className="flex items-center gap-4">
            <Link to="/" className="flex-shrink-0">
              <span
                className="text-3xl font-bold italic"
                style={{ color: "#e53238" }}
              >
                e
              </span>
              <span
                className="text-3xl font-bold italic"
                style={{ color: "#0064d2" }}
              >
                b
              </span>
              <span
                className="text-3xl font-bold italic"
                style={{ color: "#f5af02" }}
              >
                a
              </span>
              <span
                className="text-3xl font-bold italic"
                style={{ color: "#86b817" }}
              >
                y
              </span>
            </Link>
            <span className="text-xl font-semibold text-gray-800 border-l border-gray-300 pl-4">
              Selling
            </span>
          </div>

          {/* Right: tabs + button */}
          <div className="flex items-center gap-6 text-sm text-gray-600">
            {[
              "Drafts",
              "Business selling",
              "Tips for listing",
              "Promotions",
              "FAQ",
            ].map((item) => (
              <span
                key={item}
                className="hover:underline cursor-pointer hidden lg:block"
              >
                {item}
              </span>
            ))}
            <Link to="/" className="hover:underline hidden lg:block">
              My eBay
            </Link>
            <button
              onClick={handleListItem}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full text-sm font-semibold transition"
            >
              List an item
            </button>
          </div>
        </div>
      </header>

      {/* ===== HERO ===== */}
      <div className="bg-gray-100">
        <div className="max-w-screen-xl mx-auto px-6 py-16 flex items-center justify-between gap-8">
          <div className="max-w-sm">
            <h1 className="text-4xl font-bold text-gray-900 leading-tight mb-4">
              If you don't love it,
              <br />
              list it
            </h1>
            <p className="text-gray-600 mb-8 text-base">
              Cash in on your pre-loved pieces - millions of buyers are waiting.
            </p>
            <button
              onClick={handleListItem}
              className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-3 rounded-full font-semibold transition text-base"
            >
              Sell now
            </button>
          </div>

          {/* 3 ảnh */}
          <div className="flex gap-3 flex-shrink-0">
            <div className="w-44 h-52 rounded-2xl overflow-hidden bg-blue-200">
              <img
                src={shoesImg}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-44 h-52 rounded-2xl overflow-hidden bg-teal-100 mt-6">
              <img
                src={shoesImg}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-44 h-52 rounded-2xl overflow-hidden bg-red-200">
              <img
                src={shoesImg}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ===== FEATURES ===== */}
      <div className="max-w-screen-xl mx-auto px-6 py-16 border-b border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">
          Reach millions of trusted buyers on eBay
        </h2>
        <div className="grid grid-cols-3 gap-12">
          {[
            {
              title: "Quick and easy listing",
              badge: "NEW",
              desc: "Turn photos into listings with the help of AI in the app. It's never been easier.",
            },
            {
              title: "Simplified shipping",
              badge: null,
              desc: "Get discounted shipping labels on eBay, or arrange a local pickup directly with the buyer.",
            },
            {
              title: "Secure payments",
              badge: null,
              desc: "Get paid securely, with guaranteed seller protections in place. You only pay a final value fee when your item sells.",
            },
          ].map((f) => (
            <div key={f.title}>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-base font-bold text-gray-900">{f.title}</h3>
                {f.badge && (
                  <span className="text-xs font-bold border border-gray-400 text-gray-500 px-1.5 py-0.5 rounded">
                    {f.badge}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ===== DRAFTS ===== */}
      <div className="max-w-screen-xl mx-auto px-6 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Drafts</h2>
        <div className="border border-gray-200 rounded-xl p-16 text-center">
          <p className="text-gray-400 mb-4">No drafts yet.</p>
          <button
            onClick={handleListItem}
            className="text-blue-600 hover:underline text-sm font-medium"
          >
            Start a new listing →
          </button>
        </div>
      </div>

      {/* ===== CTA bottom nếu buyer hoặc chưa login ===== */}
      {(!user || user?.role === "buyer") && (
        <div className="bg-gray-50 border-t border-gray-200 py-8">
          <div className="max-w-screen-xl mx-auto px-6 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-800">
                {user ? "You have a buyer account" : "New to eBay?"}
              </h3>
              <p className="text-sm text-gray-500 mt-0.5">
                {user
                  ? "Register a seller account to start listing items."
                  : "Create an account to start selling today."}
              </p>
            </div>
            <div className="flex gap-3">
              {!user && (
                <Link
                  to="/login"
                  className="border border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-2 rounded-full text-sm font-semibold transition"
                >
                  Sign in
                </Link>
              )}
              <Link
                to="/register"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-full text-sm font-semibold transition"
              >
                {user ? "Create seller account" : "Register"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Sell;
