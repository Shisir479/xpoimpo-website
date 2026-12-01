"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import {
  MessageSquare,
  PlusCircle,
  Edit2,
  Trash2,
  X,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

const CATEGORIES = [
  "Apparel & Accessories",
  "Textiles & Fabric",
  "Shoes & Accessories",
  "Home & Garden",
  "Packaging & Printing",
  "Consumer Electronics",
  "Agriculture & Food",
  "Beauty & Personal Care",
];

export default function BuyerMyRFQsPage() {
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

  const [rfqs, setRfqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRfq, setEditingRfq] = useState<any>(null);
  const [viewingQuotesRfq, setViewingQuotesRfq] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [quantity, setQuantity] = useState(100);
  const [unit, setUnit] = useState("Pieces");
  const [targetPrice, setTargetPrice] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("Dhaka, Bangladesh");
  const [description, setDescription] = useState("");

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";

  const fetchMyRfqs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/rfq`, {
        credentials: "include",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const json = await res.json();
      setRfqs(Array.isArray(json?.data) ? json.data : []);
    } catch {
      setRfqs([]);
    } finally {
      setLoading(false);
    }
  }, [baseUrl, token]);

  useEffect(() => {
    fetchMyRfqs();
  }, [fetchMyRfqs]);

  const openCreateModal = () => {
    setEditingRfq(null);
    setTitle("");
    setCategory(CATEGORIES[0]);
    setQuantity(100);
    setUnit("Pieces");
    setTargetPrice("");
    setDeliveryLocation("Dhaka, Bangladesh");
    setDescription("");
    setModalOpen(true);
  };

  const openEditModal = (rfq: any) => {
    setEditingRfq(rfq);
    setTitle(rfq.title || "");
    setCategory(rfq.category || CATEGORIES[0]);
    setQuantity(rfq.quantity || 100);
    setUnit(rfq.unit || "Pieces");
    setTargetPrice(rfq.targetPrice ? String(rfq.targetPrice) : "");
    setDeliveryLocation(rfq.deliveryLocation || "Dhaka, Bangladesh");
    setDescription(rfq.description || "");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingRfq
        ? `${baseUrl}/rfq/${editingRfq._id}`
        : `${baseUrl}/rfq`;
      const method = editingRfq ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          ...(editingRfq ? {} : { buyerId: userId }),
          title,
          category,
          quantity: Number(quantity) || 1,
          unit,
          targetPrice: targetPrice ? Number(targetPrice) : undefined,
          deliveryLocation,
          description,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(editingRfq ? "RFQ updated!" : "RFQ posted!");
        setModalOpen(false);
        fetchMyRfqs();
      } else {
        toast.error(json.message || "Failed to save RFQ");
      }
    } catch (err: any) {
      toast.error(err.message || "Error saving RFQ");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this RFQ?")) return;
    try {
      const res = await fetch(`${baseUrl}/rfq/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const json = await res.json();
      if (json.success) {
        toast.success("RFQ deleted!");
        fetchMyRfqs();
      } else {
        toast.error(json.message || "Failed to delete RFQ");
      }
    } catch (err: any) {
      toast.error(err.message || "Error deleting RFQ");
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
            Sourcing & RFQ
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900">
            My RFQs & Inquiries ({rfqs.length})
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage, edit, delete your posted RFQs and view vendor quotations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchMyRfqs}
            className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 bg-[#eb1c24] hover:bg-[#c71118] text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
          >
            <PlusCircle size={15} />
            <span>Post New RFQ</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-gray-400">
            Loading your RFQs...
          </div>
        ) : rfqs.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <MessageSquare size={32} className="mx-auto text-gray-300" />
            <p className="text-sm font-bold text-gray-700">No RFQs posted yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Quantity</th>
                  <th className="py-3 px-4">Target Price</th>
                  <th className="py-3 px-4">Quotes</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {rfqs.map((rfq) => (
                  <tr key={rfq._id} className="hover:bg-gray-50/70 transition">
                    <td className="py-3 px-4 font-bold text-gray-900 max-w-[260px] truncate">
                      {rfq.title}
                    </td>
                    <td className="py-3 px-4 text-gray-600">{rfq.category}</td>
                    <td className="py-3 px-4 font-semibold">
                      {rfq.quantity} {rfq.unit || "Pieces"}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#eb1c24]">
                      {rfq.targetPrice ? `৳${rfq.targetPrice}` : "Negotiable"}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => setViewingQuotesRfq(rfq)}
                        className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg font-bold"
                      >
                        {rfq.proposalsCount || rfq.proposals?.length || 0} Quotes (View)
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(rfq)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg font-bold"
                      >
                        <Edit2 size={12} /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(rfq._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-bold"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit RFQ Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900">
                {editingRfq ? "Edit RFQ" : "Post New Buying Request (RFQ)"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:border-[#eb1c24]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-2.5 bg-white focus:outline-none"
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
                    value={deliveryLocation}
                    onChange={(e) => setDeliveryLocation(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Unit
                  </label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Target Price (৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:border-[#eb1c24]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#eb1c24] hover:bg-[#c71118] text-white rounded-xl font-bold"
                >
                  {saving ? "Saving..." : editingRfq ? "Update RFQ" : "Post RFQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Vendor Quotations Modal */}
      {viewingQuotesRfq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-lg font-black text-gray-900">
                  Vendor Quotations Received
                </h2>
                <p className="text-xs text-gray-500">{viewingQuotesRfq.title}</p>
              </div>
              <button
                onClick={() => setViewingQuotesRfq(null)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            {!viewingQuotesRfq.proposals || viewingQuotesRfq.proposals.length === 0 ? (
              <div className="py-8 text-center text-xs text-gray-400">
                No vendor quotations received yet for this RFQ.
              </div>
            ) : (
              <div className="space-y-3">
                {viewingQuotesRfq.proposals.map((prop: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-gray-900">
                        {prop.shopId?.basicInfo?.name || prop.vendorId?.name || "Verified Supplier"}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#eb1c24] font-black">
                        ৳{prop.offeredPrice} / {prop.unit || viewingQuotesRfq.unit || "Piece"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-gray-600">
                      <span>MOQ: <strong>{prop.minimumOrderQuantity}</strong></span>
                      <span>Delivery: <strong>{prop.deliveryTimeDays} Days</strong></span>
                      {prop.shopId?.shopSetting?.contactNo && (
                        <span>Contact: <strong>{prop.shopId.shopSetting.contactNo}</strong></span>
                      )}
                    </div>
                    {prop.note && (
                      <p className="text-gray-600 bg-white p-2.5 rounded-lg border border-gray-100">
                        {prop.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
