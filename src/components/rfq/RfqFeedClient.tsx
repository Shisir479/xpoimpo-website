"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import {
  Search,
  PlusCircle,
  MessageSquare,
  X,
  RefreshCw,
  ImagePlus,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import CountryFlagSelect from "@/components/shared/CountryFlagSelect";
import RfqCard from "@/components/rfq/RfqCard";
import {
  CountryOption,
  findCountryByNameOrCode,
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

interface RfqFeedClientProps {
  initialRfqs?: any[];
  initialHasSsr?: boolean;
}

export default function RfqFeedClient({
  initialRfqs = [],
  initialHasSsr = false,
}: RfqFeedClientProps) {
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

  const [rfqs, setRfqs] = useState<any[]>(initialRfqs);
  const [loading, setLoading] = useState(!initialHasSsr);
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
  const [deliveryLocation, setDeliveryLocation] = useState("New York, USA");
  const [packaging, setPackaging] = useState("");
  const [deadline, setDeadline] = useState("");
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

  const fetchRFQs = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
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
        if (!silent) setRfqs([]);
      } finally {
        setLoading(false);
      }
    },
    [baseUrl, token, isVendor, isAdmin, userId]
  );

  useEffect(() => {
    if (!initialHasSsr) {
      fetchRFQs(false);
    } else if (token || userId) {
      // Background sync when client session/token resolves
      fetchRFQs(true);
    }
  }, [fetchRFQs, initialHasSsr, token, userId]);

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
          deliveryLocation: deliveryLocation || "United States",
          packaging: packaging.trim() || undefined,
          deadline: deadline || undefined,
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
        setPackaging("");
        setDeadline("");
        setRfqImages([]);
        setImagePreviews([]);
        fetchRFQs(false);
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
        fetchRFQs(false);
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
    <div className="min-h-screen bg-[#f8fafc] py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
        {/* Top Banner Header (Clean White + Red RFQ Accent, Visible on Mobile & Desktop) */}
        <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-gray-200/90 px-4 pt-4 pb-7 sm:px-10 sm:py-8 shadow-xs">
          {/* Subtle Dotted Map Pattern Watermark on Right */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 140"
            className="pointer-events-none absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-48 h-16 sm:w-80 sm:h-28 text-slate-300/60"
            fill="currentColor"
          >
            <pattern id="rfq-dot-grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" />
            </pattern>
            <path
              d="M35 28 Q75 10 120 26 T210 24 Q265 14 315 34 T395 45 L385 112 Q335 125 285 105 T195 110 Q140 122 90 100 T25 96 Z"
              fill="url(#rfq-dot-grid)"
            />
          </svg>

          {/* Subtle Red Corner Accent Waves */}
          <svg
            aria-hidden="true"
            viewBox="0 0 260 64"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 w-28 h-7 sm:w-52 sm:h-14"
          >
            <path
              d="M0 16 C55 44, 125 56, 230 64 L0 64 Z"
              fill="#eb1c24"
            />
            <path
              d="M0 32 C45 50, 105 58, 175 64 L0 64 Z"
              fill="#b91c1c"
              opacity="0.85"
            />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 260 64"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 right-0 w-28 h-7 sm:w-52 sm:h-14"
          >
            <path
              d="M260 12 C205 42, 135 56, 30 64 L260 64 Z"
              fill="#eb1c24"
            />
            <path
              d="M260 28 C215 48, 155 58, 85 64 L260 64 Z"
              fill="#b91c1c"
              opacity="0.85"
            />
          </svg>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-6">
            <div className="flex items-center gap-3 sm:gap-6">
              {/* Red RFQ Document Badge Icon */}
              <div className="w-12 h-12 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl bg-red-50/80 border border-[#eb1c24]/25 sm:border-2 flex items-center justify-center shrink-0 shadow-2xs">
                <svg
                  viewBox="0 0 64 64"
                  className="w-9 h-9 sm:w-14 sm:h-14"
                  fill="none"
                >
                  <path
                    d="M16 8 H40 L50 18 V52 C50 54.2 48.2 56 46 56 H16 C13.8 56 12 54.2 12 52 V12 C12 9.8 13.8 8 16 8 Z"
                    fill="#ffffff"
                    stroke="#eb1c24"
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M40 8 V18 H50"
                    stroke="#eb1c24"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <line x1="20" y1="20" x2="34" y2="20" stroke="#eb1c24" strokeWidth="3" strokeLinecap="round" />
                  <line x1="20" y1="27" x2="42" y2="27" stroke="#eb1c24" strokeWidth="3" strokeLinecap="round" />
                  <rect x="17" y="34" width="28" height="14" rx="4" fill="#eb1c24" />
                  <text
                    x="31"
                    y="44.2"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="9.5"
                    fontWeight="900"
                    fontFamily="sans-serif"
                    letterSpacing="0.5"
                  >
                    RFQ
                  </text>
                </svg>
              </div>

              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-[9px] sm:text-[10px] font-extrabold text-[#eb1c24] uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#eb1c24] animate-pulse" />
                    {isVendor || isAdmin ? "Live B2B Feed" : "My Sourcing Hub"}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-gray-100 text-[9px] sm:text-[10px] font-bold text-gray-600">
                    {filteredRfqs.length} Active {filteredRfqs.length === 1 ? "Request" : "Requests"}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight leading-none">
                  {isVendor || isAdmin ? (
                    <>
                      <span className="text-[#eb1c24]">RFQ</span>{" "}
                      <span className="text-gray-900">News Feed</span>
                    </>
                  ) : (
                    <>
                      <span className="text-[#eb1c24]">My RFQ</span>{" "}
                      <span className="text-gray-900">Sourcing Feed</span>
                    </>
                  )}
                </h1>

                <p className="text-[11px] sm:text-sm md:text-base font-medium text-gray-600 leading-snug">
                  {isVendor || isAdmin
                    ? "Buyers post wholesale requirements, verified sellers submit direct quotations."
                    : "Post your buying requests with product photos and compare quotes from verified suppliers."}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => fetchRFQs(false)}
                className="p-2 sm:px-3.5 sm:py-2.5 rounded-xl border border-gray-200 bg-white/90 hover:bg-gray-50 text-gray-700 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
                title="Refresh RFQs"
              >
                <RefreshCw size={14} className={loading ? "animate-spin text-[#eb1c24]" : ""} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              {!isVendor && (
                <button
                  type="button"
                  onClick={() => setShowPostModal(true)}
                  className="px-3.5 py-2 sm:px-5 sm:py-2.5 bg-[#eb1c24] hover:bg-[#c71118] text-white text-[11px] sm:text-sm font-bold rounded-xl transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <PlusCircle size={15} />
                  <span>Post Buying Request</span>
                </button>
              )}
            </div>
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredRfqs.map((rfq: any) => (
              <RfqCard
                key={rfq._id}
                rfq={rfq}
                isVendor={isVendor}
                isAdmin={isAdmin}
                userId={userId}
                onSubmitQuote={(r) => setQuotingRfq(r)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Post New RFQ Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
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
                    placeholder="e.g. New York, Los Angeles Port..."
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
                    Target Price ($)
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Packaging (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bulk / 25 kg"
                    value={packaging}
                    onChange={(e) => setPackaging(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Deadline (Optional)
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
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
                  Offered Unit Price ($) *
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

