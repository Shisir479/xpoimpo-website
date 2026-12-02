"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";
import {
  MessageSquare,
  Send,
  RefreshCw,
  Clock,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

export default function VendorProductInquiriesPage() {
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const reduxToken = useAppSelector((state: any) => state.auth?.token);
  const token =
    reduxToken ||
    (session as any)?.accessToken ||
    (session as any)?.user?.accessToken;

  const [activeTab, setActiveTab] = useState<"all" | "buyer" | "vendor" | "sent" | "quotations">("all");
  const [sentInquiries, setSentInquiries] = useState<any[]>([]);
  const [myQuotations, setMyQuotations] = useState<any[]>([]);
  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id;

  const { data: shopsData } = useGetAllShopsQuery(undefined);
  const shops = Array.isArray(shopsData?.data)
    ? shopsData.data
    : Array.isArray(shopsData)
    ? shopsData
    : [];
  const myShop = shops.find(
    (s: any) => s.vendorId?._id === userId || s.vendorId === userId
  );

  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Quote modal
  const [quotingRfq, setQuotingRfq] = useState<any>(null);
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [offeredPrice, setOfferedPrice] = useState("");
  const [minOrderQuantity, setMinOrderQuantity] = useState("50");
  const [deliveryTimeDays, setDeliveryTimeDays] = useState("14");
  const [note, setNote] = useState("");

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/rfq`, {
        credentials: "include",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const json = await res.json();
      const list = Array.isArray(json?.data) ? json.data : [];
      // Filter for direct product inquiries belonging to this vendor's shop
      const productInquiries = list.filter((r: any) => {
        if (myShop?._id && r.targetShopId) {
          return String(r.targetShopId?._id || r.targetShopId) === String(myShop._id);
        }
        return Boolean(r.productId || r.targetShopId);
      });
      const sent = list.filter(
        (r: any) =>
          userId &&
          String(r.buyerId?._id || r.buyerId) === String(userId) &&
          Boolean(r.productId || r.targetShopId)
      );
      const quoted = list.filter(
        (r: any) =>
          Array.isArray(r.proposals) &&
          r.proposals.some(
            (p: any) =>
              (userId && String(p.vendorId?._id || p.vendorId) === String(userId)) ||
              (myShop?._id && String(p.shopId?._id || p.shopId) === String(myShop._id))
          )
      );
      setInquiries(productInquiries);
      setSentInquiries(sent);
      setMyQuotations(quoted);
    } catch {
      setInquiries([]);
      setSentInquiries([]);
      setMyQuotations([]);
    } finally {
      setLoading(false);
    }
  }, [baseUrl, token, myShop?._id, userId]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotingRfq?._id) return;
    setSubmittingQuote(true);
    try {
      const res = await fetch(`${baseUrl}/rfq/${quotingRfq._id}/quote`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          vendorId: userId,
          offeredPrice: Number(offeredPrice),
          unit: quotingRfq.unit || "Piece",
          minimumOrderQuantity: Number(minOrderQuantity) || 1,
          deliveryTimeDays: Number(deliveryTimeDays) || 7,
          note,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Quotation sent to buyer!");
        setQuotingRfq(null);
        setOfferedPrice("");
        setNote("");
        fetchInquiries();
      } else {
        toast.error(json.message || "Failed to send quotation");
      }
    } catch (err: any) {
      toast.error(err.message || "Error sending quotation");
    } finally {
      setSubmittingQuote(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
            Inquiry Management
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900">
            Product Inquiries ({inquiries.length})
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Direct buyer inquiries and quotation requests for your listed products
          </p>
        </div>

        <button
          onClick={fetchInquiries}
          className="p-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 self-start sm:self-auto"
        >
          <RefreshCw size={15} className={loading ? "animate-spin text-[#eb1c24]" : ""} />
        </button>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200/90 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            Total Inquiries
          </p>
          <p className="text-2xl font-black text-gray-900 mt-1">{inquiries.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-blue-100 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
            From Buyers
          </p>
          <p className="text-2xl font-black text-blue-700 mt-1">
            {inquiries.filter((i) => i.buyerId?.role !== "vendor").length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-purple-100 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-purple-600">
            From Vendors
          </p>
          <p className="text-2xl font-black text-purple-700 mt-1">
            {inquiries.filter((i) => i.buyerId?.role === "vendor").length}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveTab("all")}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            activeTab === "all"
              ? "bg-[#eb1c24] text-white border-[#eb1c24] shadow-sm"
              : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
          }`}
        >
          All Received ({inquiries.length})
        </button>
        <button
          onClick={() => setActiveTab("buyer")}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            activeTab === "buyer"
              ? "bg-blue-600 text-white border-blue-600 shadow-sm"
              : "bg-white text-gray-700 border-gray-200 hover:border-blue-300"
          }`}
        >
          From Buyers ({inquiries.filter((i) => i.buyerId?.role !== "vendor").length})
        </button>
        <button
          onClick={() => setActiveTab("vendor")}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            activeTab === "vendor"
              ? "bg-purple-600 text-white border-purple-600 shadow-sm"
              : "bg-white text-gray-700 border-gray-200 hover:border-purple-300"
          }`}
        >
          From Vendors ({inquiries.filter((i) => i.buyerId?.role === "vendor").length})
        </button>
        <button
          onClick={() => setActiveTab("sent")}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            activeTab === "sent"
              ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
              : "bg-white text-gray-700 border-gray-200 hover:border-emerald-300"
          }`}
        >
          Sent by Me ({sentInquiries.length})
        </button>
        <button
          onClick={() => setActiveTab("quotations")}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            activeTab === "quotations"
              ? "bg-gray-900 text-white border-gray-900 shadow-sm"
              : "bg-white text-gray-700 border-gray-200 hover:border-gray-400"
          }`}
        >
          My Quotations ({myQuotations.length})
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-xs text-gray-400">
          Loading product inquiries...
        </div>
      ) : activeTab === "quotations" ? (
        myQuotations.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center space-y-2">
            <Send size={32} className="mx-auto text-gray-300" />
            <p className="text-sm font-bold text-gray-700">No quotations submitted yet</p>
            <p className="text-xs text-gray-400">
              Quotations you submit to RFQs or Product Inquiries will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {myQuotations.map((inq) => {
              const myProp = (inq.proposals || []).find(
                (p: any) =>
                  (userId && String(p.vendorId?._id || p.vendorId) === String(userId)) ||
                  (myShop?._id && String(p.shopId?._id || p.shopId) === String(myShop._id))
              );
              return (
                <div
                  key={inq._id}
                  className="bg-white rounded-2xl border border-red-200/80 p-5 shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#eb1c24] font-bold uppercase tracking-wider">
                        QUOTED ({inq.status || "open"})
                      </span>
                      <span className="text-gray-400 flex items-center gap-1">
                        <Clock size={11} />
                        {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString() : "Recent"}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-gray-900">{inq.title}</h3>
                    {inq.buyerId && (
                      <div className="text-xs text-gray-700 bg-gray-50 px-3 py-2 rounded-xl border border-gray-200 space-y-0.5">
                        <div className="font-semibold">
                          {inq.buyerId.role === "vendor" ? "Vendor" : "Buyer"}:{" "}
                          <span className="font-bold">{inq.buyerId.name}</span>
                        </div>
                        {inq.buyerId.contactNo && (
                          <div className="text-[11px] font-bold text-[#eb1c24]">
                            📞 {inq.buyerId.contactNo}
                          </div>
                        )}
                        {inq.buyerId.email && (
                          <div className="text-[11px] text-gray-500">
                            ✉️ {inq.buyerId.email}
                          </div>
                        )}
                      </div>
                    )}
                    <div className="text-xs text-gray-500 flex justify-between pt-2 border-t">
                      <span>Requested Qty: <strong>{inq.quantity} {inq.unit}</strong></span>
                      <span>Target: <strong className="text-gray-800">{inq.targetPrice ? `৳${inq.targetPrice}` : "Negotiable"}</strong></span>
                    </div>
                  </div>
                  {myProp && (
                    <div className="bg-red-50/50 border border-red-100 rounded-xl p-3 text-xs space-y-1">
                      <div className="font-bold text-[#eb1c24] flex justify-between">
                        <span>Your Offer:</span>
                        <span>৳{myProp.offeredPrice}/{myProp.unit || inq.unit}</span>
                      </div>
                      <div className="text-[11px] text-gray-600">
                        MOQ: {myProp.minimumOrderQuantity} • Delivery: {myProp.deliveryTimeDays} days
                      </div>
                      {myProp.note && <p className="text-[11px] text-gray-500 italic">&ldquo;{myProp.note}&rdquo;</p>}
                      <button
                        onClick={() => {
                          setOfferedPrice(String(myProp.offeredPrice || ""));
                          setMinOrderQuantity(String(myProp.minimumOrderQuantity || "50"));
                          setDeliveryTimeDays(String(myProp.deliveryTimeDays || "14"));
                          setNote(myProp.note || "");
                          setQuotingRfq(inq);
                        }}
                        className="w-full mt-2 py-1.5 bg-white border border-red-200 hover:bg-[#eb1c24] text-[#eb1c24] hover:text-white font-bold text-[11px] rounded-lg transition cursor-pointer"
                      >
                        Edit Quotation
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : activeTab === "sent" ? (
        sentInquiries.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center space-y-2">
            <MessageSquare size={32} className="mx-auto text-gray-300" />
            <p className="text-sm font-bold text-gray-700">No sent inquiries yet</p>
            <p className="text-xs text-gray-400">
              Inquiries you send to other vendors&apos; products and their quotations will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {sentInquiries.map((inq) => (
              <div
                key={inq._id}
                className="bg-white rounded-2xl border border-emerald-200/80 p-5 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold uppercase tracking-wider">
                      SENT INQUIRY
                    </span>
                    <span className="text-gray-400 flex items-center gap-1">
                      <Clock size={11} />
                      {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString() : "Recent"}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-gray-900">{inq.title}</h3>
                  <p className="text-xs text-gray-600">{inq.description}</p>
                  <div className="text-xs text-gray-500 flex justify-between pt-2 border-t">
                    <span>Quantity: <strong>{inq.quantity} {inq.unit}</strong></span>
                    <span>Target: <strong className="text-[#eb1c24]">{inq.targetPrice ? `৳${inq.targetPrice}` : "Negotiable"}</strong></span>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    Received Quotations ({inq.proposals?.length || 0})
                  </p>
                  {(!inq.proposals || inq.proposals.length === 0) ? (
                    <p className="text-xs text-gray-400 italic">Waiting for vendor quotation...</p>
                  ) : (
                    inq.proposals.map((p: any, idx: number) => (
                      <div key={idx} className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3 text-xs space-y-1">
                        <div className="flex justify-between font-bold text-gray-900">
                          <span>{p.shopId?.basicInfo?.name || p.vendorId?.name || "Vendor"}</span>
                          <span className="text-emerald-700">৳{p.offeredPrice}/{p.unit || inq.unit}</span>
                        </div>
                        {p.vendorId?.name && (
                          <div className="text-[11px] text-gray-700 font-medium">
                            Vendor: {p.vendorId.name}
                          </div>
                        )}
                        {(p.vendorId?.contactNo || p.shopId?.shopSetting?.contactNo) && (
                          <div className="text-[11px] text-[#eb1c24] font-semibold">
                            📞 {p.vendorId?.contactNo || p.shopId?.shopSetting?.contactNo}
                          </div>
                        )}
                        {p.vendorId?.email && (
                          <div className="text-[11px] text-gray-600">
                            ✉️ {p.vendorId.email}
                          </div>
                        )}
                        <div className="text-[11px] text-gray-600">
                          MOQ: {p.minimumOrderQuantity} • Delivery: {p.deliveryTimeDays} days
                        </div>
                        {p.note && <p className="text-[11px] text-gray-500 italic">&ldquo;{p.note}&rdquo;</p>}
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : inquiries.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center space-y-2">
          <MessageSquare size={32} className="mx-auto text-gray-300" />
          <p className="text-sm font-bold text-gray-700">No product inquiries yet</p>
          <p className="text-xs text-gray-400">
            When buyers request a quotation from your product pages, they will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {inquiries
            .filter((inq) => {
              if (activeTab === "buyer") return inq.buyerId?.role !== "vendor";
              if (activeTab === "vendor") return inq.buyerId?.role === "vendor";
              return true;
            })
            .map((inq) => (
            <div
              key={inq._id}
              className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#eb1c24] font-bold text-[10px] uppercase">
                    Product Inquiry
                  </span>
                  <span className="text-gray-400 flex items-center gap-1 text-[11px]">
                    <Clock size={11} />
                    {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString() : "Recent"}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-gray-900 line-clamp-2">
                  {inq.title}
                </h3>

                {inq.buyerId && (
                  <div className="text-xs text-gray-700 bg-red-50/40 px-3 py-2 rounded-xl border border-red-100 space-y-1">
                    <div className="font-semibold">
                      {inq.buyerId.role === "vendor" ? "Vendor" : "Buyer"}:{" "}
                      <span className="font-bold">{inq.buyerId.name}</span>
                    </div>
                    {inq.buyerId.contactNo && (
                      <a
                        href={`tel:${inq.buyerId.contactNo}`}
                        className="block font-bold text-[#eb1c24] hover:underline"
                      >
                        📞 {inq.buyerId.contactNo}
                      </a>
                    )}
                    {inq.buyerId.email && (
                      <a
                        href={`mailto:${inq.buyerId.email}`}
                        className="block text-gray-700 hover:underline truncate"
                      >
                        ✉️ {inq.buyerId.email}
                      </a>
                    )}
                  </div>
                )}

                <p className="text-xs text-gray-500 line-clamp-3">{inq.description}</p>
              </div>

              <div className="pt-3 border-t border-gray-100 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Quantity:</span>
                  <strong className="text-gray-900">
                    {inq.quantity} {inq.unit || "Piece"}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Target Price:</span>
                  <strong className="text-[#eb1c24]">
                    {inq.targetPrice ? `৳${inq.targetPrice}` : "Negotiable"}
                  </strong>
                </div>

                {(() => {
                  const alreadyQuoted =
                    Array.isArray(inq.proposals) &&
                    inq.proposals.some(
                      (p: any) =>
                        (userId && String(p.vendorId?._id || p.vendorId) === String(userId)) ||
                        (myShop?._id && String(p.shopId?._id || p.shopId) === String(myShop._id))
                    );
                  const isDisabled =
                    inq.canSubmitProductQuotation === false || alreadyQuoted;
                  return (
                    <button
                      disabled={isDisabled}
                      onClick={() => setQuotingRfq(inq)}
                      className={`w-full mt-2 py-2.5 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition ${
                        isDisabled
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-red-50 hover:bg-[#eb1c24] text-[#eb1c24] hover:text-white cursor-pointer"
                      }`}
                    >
                      <Send size={13} />
                      <span>
                        {inq.canSubmitProductQuotation === false
                          ? "Upgrade Tier to Quote"
                          : alreadyQuoted
                          ? "Already Quoted"
                          : "Send Quotation"}
                      </span>
                    </button>
                  );
                })()}
              </div>
            </div>
          ))}
        </div>
      )}

      {quotingRfq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-black text-gray-900">Send Quotation</h2>
              <button
                onClick={() => setQuotingRfq(null)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitQuote} className="space-y-3.5 text-xs">
              <div className="p-3 bg-gray-50 rounded-xl font-semibold text-gray-700">
                {quotingRfq.title}
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Offered Unit Price (৳) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={offeredPrice}
                  onChange={(e) => setOfferedPrice(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:border-[#eb1c24]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">MOQ</label>
                  <input
                    type="number"
                    min={1}
                    value={minOrderQuantity}
                    onChange={(e) => setMinOrderQuantity(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Delivery (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={deliveryTimeDays}
                    onChange={(e) => setDeliveryTimeDays(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Note to Buyer
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setQuotingRfq(null)}
                  className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingQuote}
                  className="px-5 py-2 bg-[#eb1c24] hover:bg-[#c71118] text-white rounded-xl font-bold"
                >
                  {submittingQuote ? "Sending..." : "Send Quotation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
