"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import {
  Search,
  Clock,
  MapPin,
  Send,
  PlusCircle,
  MessageSquare,
  Package,
  X,
  RefreshCw,
  ImagePlus,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import CountryFlagSelect from "@/components/shared/CountryFlagSelect";
import {
  CountryOption,
  findCountryByNameOrCode,
  getFlagUrl,
} from "@/data/countries";

const CATEGORIES = [
  "All Categories",
  "Apparel & Accessories",
  "Textiles & Fabric",
  "Shoes & Accessories",
  "Home & Garden",
  "Packaging & Printing",
  "Consumer Electronics",
  "Agriculture & Food",
  "Beauty & Personal Care",
];

export default function RFQFeedPage() {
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
  const userRole = (
    (session?.user as any)?.role ||
    currentUser?.role ||
    "customer"
  ).toLowerCase();
  const isVendor = userRole === "vendor" || userRole === "seller";
  const isAdmin = userRole === "admin" || userRole === "super-admin";

  const [rfqs, setRfqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [searchKeyword, setSearchKeyword] = useState("");

  // Post New RFQ Modal
  const [showPostModal, setShowPostModal] = useState(false);
  const [posting, setPosting] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[1]);
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState(100);
  const [unit, setUnit] = useState("Pieces");
  const [targetPrice, setTargetPrice] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("Dhaka, Bangladesh");
  const [buyerCountry, setBuyerCountry] = useState<CountryOption | null>(null);
  const [rfqImages, setRfqImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  useEffect(() => {
    const uCountry =
      (currentUser as any)?.country ||
      (currentUser as any)?.address?.country ||
      (session?.user as any)?.country;
    const uCode =
      (currentUser as any)?.countryCode || (session?.user as any)?.countryCode;
    const matched = findCountryByNameOrCode(uCountry, uCode);
    if (matched) {
      setBuyerCountry((prev) => prev || matched);
      return;
    }
    if (!token) return;
    const apiBase =
      process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";
    fetch(`${apiBase}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        const me = json?.data;
        const m = findCountryByNameOrCode(
          me?.country || me?.address?.country,
          me?.countryCode
        );
        if (m) setBuyerCountry((prev) => prev || m);
      })
      .catch(() => {});
  }, [currentUser, session, token]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = 5 - rfqImages.length;
    if (remaining <= 0) {
      toast.error("Maximum 5 product images allowed");
      return;
    }
    const chosen = files.slice(0, remaining);
    setRfqImages((prev) => [...prev, ...chosen]);
    chosen.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, String(reader.result || "")]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const removeImageAt = (idx: number) => {
    setRfqImages((prev) => prev.filter((_, i) => i !== idx));
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  // Vendor Quote Modal
  const [quotingRfq, setQuotingRfq] = useState<any>(null);
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [offeredPrice, setOfferedPrice] = useState("");
  const [minOrderQuantity, setMinOrderQuantity] = useState("100");
  const [deliveryTimeDays, setDeliveryTimeDays] = useState("14");
  const [note, setNote] = useState("");

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";

  const fetchRFQs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/rfq`, {
        credentials: "include",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const json = await res.json();
      const list = Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json)
        ? json
        : [];

      const generalRfqs = list.filter(
        (r: any) => !r.targetShopId && !r.targetProductId
      );

      // Buyer isolation: Buyers can ONLY see their own RFQs
      if (!isVendor && !isAdmin) {
        const myRfqs = userId
          ? generalRfqs.filter(
              (r: any) =>
                String(r.buyerId?._id || r.buyerId) === String(userId)
            )
          : [];
        setRfqs(myRfqs);
      } else {
        setRfqs(generalRfqs);
      }
    } catch (err) {
      console.error("Failed to fetch RFQs:", err);
      setRfqs([]);
    } finally {
      setLoading(false);
    }
  }, [baseUrl, token, isVendor, isAdmin, userId]);

  useEffect(() => {
    fetchRFQs();
  }, [fetchRFQs]);

  const handlePostRFQ = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      toast.error("Please login first to post an RFQ.");
      return;
    }
    setPosting(true);
    try {
      const formData = new FormData();
      formData.append(
        "data",
        JSON.stringify({
          buyerId: userId,
          title,
          category,
          description,
          quantity: Number(quantity) || 1,
          unit,
          targetPrice: targetPrice ? Number(targetPrice) : undefined,
          deliveryLocation: deliveryLocation || "Bangladesh",
          ...(buyerCountry
            ? {
                buyerCountry: buyerCountry.name,
                buyerCountryCode: buyerCountry.code,
                buyerCountryFlag: buyerCountry.flag,
              }
            : {}),
        })
      );
      rfqImages.forEach((file) => formData.append("images", file));

      const res = await fetch(`${baseUrl}/rfq`, {
        method: "POST",
        credentials: "include",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Buying Request (RFQ) posted successfully!");
        setShowPostModal(false);
        setTitle("");
        setDescription("");
        setTargetPrice("");
        setRfqImages([]);
        setImagePreviews([]);
        fetchRFQs();
      } else {
        toast.error(json.message || "Failed to post RFQ");
      }
    } catch (err: any) {
      toast.error(err.message || "Error posting RFQ");
    } finally {
      setPosting(false);
    }
  };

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
          unit: quotingRfq.unit || "Pieces",
          minimumOrderQuantity: Number(minOrderQuantity) || 1,
          deliveryTimeDays: Number(deliveryTimeDays) || 7,
          note,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Quotation submitted successfully!");
        setQuotingRfq(null);
        setOfferedPrice("");
        setNote("");
        fetchRFQs();
      } else {
        toast.error(json.message || "Failed to submit quotation");
      }
    } catch (err: any) {
      toast.error(err.message || "Error submitting quotation");
    } finally {
      setSubmittingQuote(false);
    }
  };

  const filteredRfqs = rfqs.filter((rfq) => {
    const matchesCat =
      selectedCategory === "All Categories" || rfq.category === selectedCategory;
    const matchesSearch =
      !searchKeyword.trim() ||
      rfq.title?.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      rfq.description?.toLowerCase().includes(searchKeyword.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Header */}
        <div className="bg-white rounded-2xl border border-gray-200/90 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#eb1c24] animate-pulse" />
              {isVendor || isAdmin ? "Live B2B Marketplace" : "My Sourcing Requests"}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-0.5">
              {isVendor || isAdmin
                ? "Buyer Buying Requests (RFQ Feed)"
                : "My Buying Requests (RFQs)"}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              {isVendor || isAdmin
                ? "Browse active wholesale buying requirements from corporate buyers and send your quotations."
                : "Post your wholesale sourcing requirements and review quotes from verified suppliers. Other buyers' RFQs are kept private."}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={fetchRFQs}
              className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition"
              title="Refresh"
            >
              <RefreshCw size={16} className={loading ? "animate-spin text-[#eb1c24]" : ""} />
            </button>
            {!isVendor && (
              <button
                onClick={() => setShowPostModal(true)}
                className="px-5 py-2.5 bg-[#eb1c24] hover:bg-[#c71118] text-white text-xs sm:text-sm font-bold rounded-xl transition flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <PlusCircle size={16} />
                <span>Post Buying Request</span>
              </button>
            )}
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="bg-white rounded-2xl border border-gray-200/90 p-4 shadow-xs flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search RFQs by product name or specification..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-[#eb1c24]"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl text-xs sm:text-sm bg-white focus:outline-none focus:border-[#eb1c24]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* RFQ List */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-gray-200/90 p-12 text-center text-sm text-gray-400">
            Loading buying requests...
          </div>
        ) : filteredRfqs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200/90 p-12 text-center space-y-3">
            <MessageSquare size={36} className="mx-auto text-gray-300" />
            <h3 className="text-base font-bold text-gray-800">
              {isVendor || isAdmin
                ? "No open buying requests found"
                : "You haven't posted any RFQs yet"}
            </h3>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              {isVendor || isAdmin
                ? "Check back soon for new wholesale inquiries from buyers."
                : "Create your first Request for Quotation (RFQ) to receive competitive offers from verified factories."}
            </p>
            {!isVendor && (
              <button
                onClick={() => setShowPostModal(true)}
                className="mt-2 px-5 py-2.5 bg-[#eb1c24] hover:bg-[#c71118] text-white text-xs font-bold rounded-xl transition inline-flex items-center gap-1.5"
              >
                <PlusCircle size={14} />
                <span>Post Buying Request</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRfqs.map((rfq: any) => (
              <div
                key={rfq._id}
                className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs hover:border-[#eb1c24]/50 hover:shadow-md transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#eb1c24] font-bold text-[10px] uppercase">
                      {rfq.category}
                    </span>
                    <span className="text-gray-400 flex items-center gap-1 text-[11px]">
                      <Clock size={11} />
                      {rfq.createdAt
                        ? new Date(rfq.createdAt).toLocaleDateString()
                        : "Recent"}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-gray-900 line-clamp-2">
                    {rfq.title}
                  </h3>

                  {Array.isArray(rfq.images) && rfq.images.length > 0 && (
                    <div className="space-y-2">
                      <a
                        href={rfq.images[0]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full h-40 rounded-xl overflow-hidden border border-gray-100 bg-gray-50"
                      >
                        <img
                          src={rfq.images[0]}
                          alt={rfq.title}
                          className="w-full h-full object-cover hover:scale-105 transition duration-300"
                        />
                      </a>
                      {rfq.images.length > 1 && (
                        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                          {rfq.images.slice(1).map((img: string, idx: number) => (
                            <a
                              key={idx}
                              href={img}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200 shrink-0"
                            >
                              <img
                                src={img}
                                alt={`${rfq.title} ${idx + 2}`}
                                className="w-full h-full object-cover"
                              />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {(() => {
                    const buyerCountryName =
                      rfq.buyerCountry ||
                      rfq.buyerId?.country ||
                      rfq.buyerId?.address?.country ||
                      "";
                    const buyerCountryFlag = getFlagUrl(
                      buyerCountryName,
                      rfq.buyerCountryCode || rfq.buyerId?.countryCode,
                      rfq.buyerCountryFlag || rfq.buyerId?.countryFlag
                    );
                    if (!buyerCountryName) return null;
                    return (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100 border border-gray-200 text-[11px] font-bold text-gray-800">
                        {buyerCountryFlag && (
                          <img
                            src={buyerCountryFlag}
                            alt={buyerCountryName}
                            className="w-4 h-3 object-cover rounded-[2px] border border-gray-200 shrink-0"
                          />
                        )}
                        <span>Buyer Country: {buyerCountryName}</span>
                      </div>
                    );
                  })()}

                  {(isVendor || isAdmin) && rfq.buyerId && (
                    <div className="text-xs text-gray-700 bg-red-50/40 px-3 py-2.5 rounded-xl border border-red-100 space-y-1.5">
                      <div className="font-semibold text-gray-900">
                        Buyer: <span className="font-bold">{rfq.buyerId.name}</span>
                        {rfq.buyerId.companyName ? (
                          <span className="text-gray-500 font-normal"> ({rfq.buyerId.companyName})</span>
                        ) : null}
                      </div>
                      {(rfq.buyerId.contactNo || rfq.buyerId.email) && (
                        <div className="flex flex-col gap-1 pt-1 border-t border-red-100/70">
                          {rfq.buyerId.contactNo && (
                            <a
                              href={`tel:${rfq.buyerId.contactNo}`}
                              className="text-xs font-bold text-[#eb1c24] hover:underline flex items-center gap-1.5"
                            >
                              <span>📞</span>
                              <span>{rfq.buyerId.contactNo}</span>
                            </a>
                          )}
                          {rfq.buyerId.email && (
                            <a
                              href={`mailto:${rfq.buyerId.email}`}
                              className="text-xs font-semibold text-gray-800 hover:text-[#eb1c24] hover:underline flex items-center gap-1.5 truncate"
                            >
                              <span>✉️</span>
                              <span className="truncate">{rfq.buyerId.email}</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">
                    {rfq.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Required Quantity:</span>
                    <strong className="text-gray-900">
                      {rfq.quantity} {rfq.unit || "Pieces"}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Target Price:</span>
                    <strong className="text-[#eb1c24]">
                      {rfq.targetPrice ? `৳${rfq.targetPrice}` : "Negotiable"}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-gray-500">
                    <span className="flex items-center gap-1">
                      <MapPin size={11} className="text-gray-400" />
                      {rfq.deliveryLocation || "Bangladesh"}
                    </span>
                    <span className="font-semibold text-gray-700">
                      {rfq.proposalsCount || 0} Quotes
                    </span>
                  </div>

                  {isVendor && (() => {
                    const alreadyQuoted =
                      Array.isArray(rfq.proposals) &&
                      rfq.proposals.some(
                        (p: any) =>
                          userId && String(p.vendorId?._id || p.vendorId) === String(userId)
                      );
                    const isDisabled =
                      rfq.canSubmitQuotation === false || alreadyQuoted;
                    return (
                      <button
                        disabled={isDisabled}
                        onClick={() => setQuotingRfq(rfq)}
                        className={`w-full mt-2 py-2.5 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition ${
                          isDisabled
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "bg-red-50 hover:bg-[#eb1c24] text-[#eb1c24] hover:text-white cursor-pointer"
                        }`}
                      >
                        <Send size={13} />
                        <span>
                          {rfq.canSubmitQuotation === false
                            ? "Upgrade Tier to Quote"
                            : alreadyQuoted
                            ? "Already Quoted"
                            : "Submit Quotation"}
                        </span>
                      </button>
                    );
                  })()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Post New RFQ Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900">
                Post New Buying Request (RFQ)
              </h2>
              <button
                onClick={() => setShowPostModal(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handlePostRFQ} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Product / Requirement Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 5,000 pcs 100% Cotton T-Shirts 180GSM"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:border-[#eb1c24]"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2.5 bg-white focus:outline-none"
                >
                  {CATEGORIES.slice(1).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <CountryFlagSelect
                    label="Buyer Country & Flag"
                    placeholder="Auto from account / select"
                    value={buyerCountry?.name || ""}
                    onChange={(c) => setBuyerCountry(c)}
                    required={false}
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Delivery Location *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dhaka, Chittagong Port..."
                    value={deliveryLocation}
                    onChange={(e) => setDeliveryLocation(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1.5">
                  Product Photo / Reference Images (Optional, up to 5)
                </label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {imagePreviews.map((src, idx) => (
                    <div
                      key={idx}
                      className="relative w-16 h-16 rounded-xl border border-gray-200 overflow-hidden bg-gray-50"
                    >
                      <img
                        src={src}
                        alt={`RFQ photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImageAt(idx)}
                        className="absolute top-0.5 right-0.5 p-1 rounded-full bg-black/65 text-white hover:bg-[#eb1c24]"
                      >
                        <Trash2 size={10} />
                      </button>
                    </div>
                  ))}
                  {rfqImages.length < 5 && (
                    <label className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-300 hover:border-[#eb1c24] flex flex-col items-center justify-center gap-0.5 cursor-pointer text-gray-500 hover:text-[#eb1c24] transition bg-gray-50">
                      <ImagePlus size={16} />
                      <span className="text-[9px] font-bold">Add Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageSelect}
                        className="hidden"
                      />
                    </label>
                  )}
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
                    placeholder="Optional"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Detailed Specifications *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe material, size, packaging, and delivery terms..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:border-[#eb1c24]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={posting}
                  className="px-5 py-2 bg-[#eb1c24] hover:bg-[#c71118] text-white rounded-xl font-bold"
                >
                  {posting ? "Posting..." : "Submit RFQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vendor Submit Quote Modal */}
      {quotingRfq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-black text-gray-900">
                Submit Quotation
              </h2>
              <button
                onClick={() => setQuotingRfq(null)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitQuote} className="space-y-3.5 text-xs">
              <div className="p-3 bg-gray-50 rounded-xl text-gray-700 font-semibold">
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
                  <label className="font-bold text-gray-700 block mb-1">
                    MOQ
                  </label>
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
                  placeholder="Include sample availability, payment terms, etc."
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
