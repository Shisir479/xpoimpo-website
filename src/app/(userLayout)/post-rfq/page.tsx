"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Send, X, CheckCircle2, Globe } from "lucide-react";

const CATEGORIES = [
  "Apparel & Accessories",
  "Garments & Apparel",
  "Textile & Fabrics",
  "Leather & Footwear",
  "Electronics & Hardware",
  "Agriculture & Food Processing",
  "Plastics & Packaging",
  "Home & Handicrafts",
  "Beauty & Personal Care",
  "Other Wholesale",
];

export default function PostRfqLandingPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const reduxToken = useAppSelector((state: any) => state.auth?.token);
  const token =
    reduxToken ||
    (session as any)?.accessToken ||
    (session as any)?.user?.accessToken;
  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id;

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";

  // Empty RFQ form fields
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Garments & Apparel");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("Pieces");
  const [targetPrice, setTargetPrice] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Buyer Registration Popup Modal
  const [showRegModal, setShowRegModal] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regCompany, setRegCompany] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const submitRfqRequest = async (authToken?: string, buyerId?: string) => {
    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/rfq`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          title,
          category,
          quantity: Number(quantity) || 1,
          unit,
          targetPrice: targetPrice ? Number(targetPrice) : undefined,
          deliveryLocation: deliveryLocation || "Bangladesh",
          description,
          ...(buyerId ? { buyerId } : {}),
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Your Live RFQ has been posted!");
        setTitle("");
        setQuantity("");
        setTargetPrice("");
        setDeliveryLocation("");
        setDescription("");
        router.push("/rfq-feed");
      } else {
        toast.error(json.message || "Failed to post RFQ");
      }
    } catch {
      toast.error("Error posting RFQ");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRfqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !quantity) {
      toast.error("Please enter product name and quantity");
      return;
    }
    if (!userId) {
      setShowRegModal(true);
      return;
    }
    await submitRfqRequest(token, userId);
  };

  const handleBuyerRegisterAndPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegLoading(true);
    try {
      const res = await fetch(`${baseUrl}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          contactNo: regPhone,
          companyName: regCompany,
          password: regPassword,
          role: "buyer",
        }),
      });
      const json = await res.json();
      if (json.success) {
        const newToken = json?.data?.accessToken || json?.accessToken;
        const newUserId = json?.data?.user?._id || json?.data?._id;
        toast.success("Buyer account created! Posting your RFQ...");
        setShowRegModal(false);
        await submitRfqRequest(newToken, newUserId);
      } else {
        toast.error(json.message || "Registration failed");
      }
    } catch {
      toast.error("Error creating buyer account");
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50/40 via-gray-50 to-white py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border border-red-100 p-6 sm:p-8 text-center space-y-3 shadow-xs">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
            Post Your Buying Requirement (RFQ)
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 max-w-xl mx-auto">
            Tell verified manufacturers and wholesalers what you need and receive competitive quotations directly.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 text-[11px] font-bold text-gray-700">
            <div className="bg-gray-50 border border-gray-200/80 rounded-xl py-2 px-3">
              ✅ Verified Factories
            </div>
            <div className="bg-gray-50 border border-gray-200/80 rounded-xl py-2 px-3">
              ⚡ Direct Supplier Quotes
            </div>
            <div className="bg-gray-50 border border-gray-200/80 rounded-xl py-2 px-3">
              🆓 100% Free for Buyers
            </div>
          </div>
        </div>

        <form
          onSubmit={handleRfqSubmit}
          className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-5 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="font-bold text-gray-700 block mb-1">
                Product / Requirement Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 100% Cotton Crewneck T-Shirt"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-[#eb1c24]"
              />
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-[#eb1c24]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">
                Delivery Location
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Bangladesh, USA, UK"
                value={deliveryLocation}
                onChange={(e) => setDeliveryLocation(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-[#eb1c24]"
              />
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">
                Quantity *
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="e.g. 500"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-[#eb1c24]"
              />
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">Unit</label>
              <input
                type="text"
                placeholder="Pieces, Kg, Boxes"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-[#eb1c24]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-bold text-gray-700 block mb-1">
                Target Price (৳)
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 250"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-[#eb1c24]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-bold text-gray-700 block mb-1">
                Detailed Specifications *
              </label>
              <textarea
                rows={4}
                placeholder="Describe fabric, GSM, size breakdown, packaging, or delivery terms..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-[#eb1c24]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Send size={16} />
            <span>{submitting ? "Posting RFQ..." : "Post Live Buying Request"}</span>
          </button>
        </form>
      </div>

      {/* Buyer Registration Popup Modal */}
      {showRegModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-base font-black text-gray-900">
                  Quick Buyer Registration
                </h2>
                <p className="text-[11px] text-gray-500">
                  Create your free buyer account to publish your RFQ
                </p>
              </div>
              <button
                onClick={() => setShowRegModal(false)}
                className="p-1 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleBuyerRegisterAndPost} className="space-y-3 text-xs">
              <input
                type="text"
                required
                placeholder="Full Name *"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
              />
              <input
                type="email"
                required
                placeholder="Business Email *"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
              />
              <input
                type="text"
                required
                placeholder="Mobile / WhatsApp Number *"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
              />
              <input
                type="text"
                placeholder="Company / Organization Name"
                value={regCompany}
                onChange={(e) => setRegCompany(e.target.value)}
                className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6 chars) *"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="w-full border rounded-xl p-2.5 outline-none focus:border-[#eb1c24]"
              />
              <button
                type="submit"
                disabled={regLoading}
                className="w-full py-3 bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <CheckCircle2 size={15} />
                <span>
                  {regLoading ? "Creating Account..." : "Register & Post RFQ"}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
