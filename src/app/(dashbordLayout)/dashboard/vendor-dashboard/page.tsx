"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";
import { useGetAllProductsLimitedQuery } from "@/redux/featured/product/productApi";
import { Button } from "@/components/ui/button";
import {
  Package,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquare,
  Sparkles,
  Inbox,
  Send,
  RefreshCw,
  Store,
  PlusCircle,
  ExternalLink,
  ChevronRight,
  Calendar,
} from "lucide-react";

export default function VendorDashboardPage() {
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);

  const [filter, setFilter] = useState("all");
  const [customRange, setCustomRange] = useState({ start: "", end: "" });

  const [rfqs, setRfqs] = useState<any[]>([]);
  const reduxToken = useAppSelector((state: any) => state.auth?.token);
  const token =
    reduxToken ||
    (session as any)?.accessToken ||
    (session as any)?.user?.accessToken;

  useEffect(() => {
    async function loadRfqs() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1"}/rfq`,
          {
            credentials: "include",
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          }
        );
        const json = await res.json();
        setRfqs(Array.isArray(json?.data) ? json.data : []);
      } catch {
        setRfqs([]);
      }
    }
    loadRfqs();
  }, [token]);

  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id;
  const userName = session?.user?.name || currentUser?.name || "Merchant";

  const { data: shopsData, isFetching: isFetchingShops, refetch: refetchShops } =
    useGetAllShopsQuery(undefined);
  const shops = Array.isArray(shopsData?.data)
    ? shopsData.data
    : Array.isArray(shopsData)
    ? shopsData
    : [];
  const myShop = shops.find(
    (s: any) => s.vendorId?._id === userId || s.vendorId === userId
  );

  const {
    data: productsData,
    isLoading: isLoadingProducts,
    isFetching: isFetchingProducts,
    refetch: refetchProducts,
  } = useGetAllProductsLimitedQuery({ limit: 100 });

  const allProducts = Array.isArray((productsData as any)?.data)
    ? (productsData as any).data
    : Array.isArray(productsData)
    ? productsData
    : [];

  const myProducts = myShop
    ? allProducts.filter(
        (p: any) => p.shopId === myShop._id || p.shopId?._id === myShop._id
      )
    : [];

  const totalProducts = myProducts.length;
  const publishedProducts = myProducts.filter(
    (p: any) => p.description?.status === "publish"
  ).length;
  const draftProducts = myProducts.filter(
    (p: any) => p.description?.status === "draft"
  ).length;
  const pendingProducts = myProducts.filter((p: any) =>
    ["pending", "pending-approval"].includes(p.description?.status)
  ).length;

  const tier = myShop?.tier || "Standard";
  const maxProducts = myShop?.maxProductsLimit || 10;
  const isFetching = isFetchingShops || isFetchingProducts;

  const handleRefresh = () => {
    refetchShops();
    refetchProducts();
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr || "N/A";
    }
  };

  const productCards = [
    {
      title: "Total Products",
      value: totalProducts,
      icon: <Package className="w-5 h-5 text-blue-600" />,
      bg: "bg-blue-50 text-blue-700 border-blue-200",
      description: `Limit: ${totalProducts} / ${maxProducts} products`,
    },
    {
      title: "Published Products",
      value: publishedProducts,
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
      bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
      description: "Live in public wholesale catalog",
    },
    {
      title: "Draft Products",
      value: draftProducts,
      icon: <FileText className="w-5 h-5 text-slate-600" />,
      bg: "bg-slate-50 text-slate-700 border-slate-200",
      description: "Saved as draft",
    },
  ];

  const hasMyProposal = (r: any) =>
    Array.isArray(r.proposals) &&
    r.proposals.some(
      (p: any) =>
        (userId && String(p.vendorId?._id || p.vendorId) === String(userId)) ||
        (myShop?._id && String(p.shopId?._id || p.shopId) === String(myShop._id))
    );

  const availableRfqs = rfqs.filter(
    (r) =>
      !r.targetShopId &&
      !r.targetProductId &&
      (r.status === "open" || !r.status)
  );

  const myDirectInquiries = rfqs.filter(
    (r) =>
      myShop?._id &&
      r.targetShopId &&
      String(r.targetShopId?._id || r.targetShopId) === String(myShop._id)
  );

  const mySubmittedQuotations = rfqs.filter((r) => hasMyProposal(r));
  const pendingResponses = myDirectInquiries.filter((r) => !hasMyProposal(r));

  const inquiryCards = [
    {
      title: "Available RFQs",
      value: availableRfqs.length,
      icon: <MessageSquare className="w-5 h-5 text-cyan-600" />,
      bg: "bg-cyan-50 text-cyan-700 border-cyan-200",
      description: "Open general RFQs from buyers",
    },
    {
      title: "My Inquiries",
      value: myDirectInquiries.length,
      icon: <Inbox className="w-5 h-5 text-rose-600" />,
      bg: "bg-rose-50 text-rose-700 border-rose-200",
      description: "Direct product inquiries to you",
    },
    {
      title: "My Quotations",
      value: mySubmittedQuotations.length,
      icon: <Send className="w-5 h-5 text-green-600" />,
      bg: "bg-green-50 text-green-700 border-green-200",
      description: "Quotations submitted by you",
    },
    {
      title: "Pending Responses",
      value: pendingResponses.length,
      icon: <Sparkles className="w-5 h-5 text-orange-600" />,
      bg: "bg-orange-50 text-orange-700 border-orange-200",
      description: "Direct inquiries awaiting your quote",
    },
  ];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto">
      {/* ── Top Header & Filter Row (Matches AdminDashboard) ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
              {tier.toUpperCase()} TIER • YEARLY ACTIVE
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight mt-0.5">
            {myShop?.basicInfo?.name || `${userName}'s Vendor Dashboard`}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Real-time overview of your wholesale products, buyer inquiries, and storefront
          </p>
        </div>

        {/* Date Filter Controls & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {["all", "daily", "weekly", "monthly", "yearly", "custom"].map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? "default" : "outline"}
              className={`capitalize text-xs font-bold ${
                filter === f
                  ? "bg-[#eb1c24] hover:bg-[#c71118] text-white"
                  : "text-gray-700 hover:text-gray-900"
              }`}
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}

          {filter === "custom" && (
            <div className="flex items-center gap-1.5 text-xs bg-gray-50 p-1 rounded-lg border border-gray-200">
              <input
                type="date"
                className="border border-gray-300 rounded px-2 py-1 text-xs bg-white text-gray-800"
                value={customRange.start}
                onChange={(e) =>
                  setCustomRange((prev) => ({ ...prev, start: e.target.value }))
                }
              />
              <span className="text-gray-400 font-bold">to</span>
              <input
                type="date"
                className="border border-gray-300 rounded px-2 py-1 text-xs bg-white text-gray-800"
                value={customRange.end}
                onChange={(e) =>
                  setCustomRange((prev) => ({ ...prev, end: e.target.value }))
                }
              />
            </div>
          )}

          <Button
            size="sm"
            variant="outline"
            className="text-gray-600 hover:text-gray-900 ml-1"
            onClick={handleRefresh}
            disabled={isFetching}
          >
            <RefreshCw
              size={14}
              className={`${isFetching ? "animate-spin text-[#eb1c24]" : ""}`}
            />
          </Button>
        </div>
      </div>

      {/* ── 1. PRODUCT STATISTICS ── */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-blue-600" />
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Product Sourcing Statistics
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {productCards.map((card, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-200/90 p-4.5 shadow-xs hover:shadow-md transition-shadow duration-200 flex flex-col justify-between space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600">
                  {card.title}
                </span>
                <div className={`p-2 rounded-lg border ${card.bg}`}>
                  {card.icon}
                </div>
              </div>
              <div>
                {isLoadingProducts ? (
                  <div className="h-8 w-20 bg-gray-100 rounded animate-pulse my-1" />
                ) : (
                  <div className="text-2xl font-black text-gray-900 tracking-tight">
                    {Number(card.value).toLocaleString()}
                  </div>
                )}
                <p className="text-[11px] text-gray-400 font-medium truncate mt-0.5">
                  {card.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 2. INQUIRY STATISTICS ── */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-cyan-600" />
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Inquiry & RFQ Operations
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {inquiryCards.map((card, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-200/90 p-4.5 shadow-xs hover:shadow-md transition-shadow duration-200 flex flex-col justify-between space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600">
                  {card.title}
                </span>
                <div className={`p-2 rounded-lg border ${card.bg}`}>
                  {card.icon}
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {Number(card.value).toLocaleString()}
                </div>
                <p className="text-[11px] text-gray-400 font-medium truncate mt-0.5">
                  {card.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 3. RECENT ACTIVITY LISTS (Matches AdminDashboard) ── */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h2 className="text-lg font-black text-gray-900 tracking-tight">
              Recent Storefront Activity
            </h2>
            <p className="text-xs text-gray-500">
              Your recently listed wholesale products and buyer RFQ inquiries
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Products */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs flex flex-col justify-between overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                  <Package size={16} />
                </div>
                <h3 className="font-bold text-sm text-gray-900">
                  Recently Added Products
                </h3>
              </div>
              <Link
                href="/product-listing"
                className="text-xs text-emerald-600 hover:underline font-semibold flex items-center gap-0.5"
              >
                <span>View All</span>
                <ChevronRight size={13} />
              </Link>
            </div>

            <div className="divide-y divide-gray-100 flex-1">
              {isLoadingProducts ? (
                <div className="p-6 text-center text-xs text-gray-400">
                  Loading products...
                </div>
              ) : myProducts.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-400">
                  No products listed yet
                </div>
              ) : (
                myProducts.slice(0, 5).map((prod: any) => (
                  <div
                    key={prod._id}
                    className="p-3 hover:bg-gray-50/80 transition flex items-center gap-3"
                  >
                    <div className="w-11 h-11 rounded-lg bg-gray-100 border overflow-hidden shrink-0 relative">
                      {prod.featuredImg ? (
                        <Image
                          src={prod.featuredImg}
                          alt={prod.description?.name || "Product"}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <Package size={16} />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="text-xs font-bold text-gray-900 truncate">
                          {prod.description?.name || "Product Item"}
                        </h4>
                        <span
                          className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded shrink-0 ${
                            prod.description?.status === "publish"
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {prod.description?.status || "draft"}
                        </span>
                      </div>

                      <div className="text-[10px] text-gray-400 flex items-center justify-between">
                        <span>MOQ: {prod.productInfo?.moq || 1}</span>
                        <span className="flex items-center gap-1">
                          <Calendar size={10} /> {formatDate(prod.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Storefront & Tier Summary */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs flex flex-col justify-between overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-red-50 text-[#eb1c24]">
                  <Store size={16} />
                </div>
                <h3 className="font-bold text-sm text-gray-900">
                  Storefront & Membership Details
                </h3>
              </div>
              <Link
                href="/rfq-feed"
                className="text-xs text-[#eb1c24] hover:underline font-semibold flex items-center gap-0.5"
              >
                <span>Browse RFQs</span>
                <ChevronRight size={13} />
              </Link>
            </div>

            <div className="p-4 space-y-3 text-xs flex-1">
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Store Name:</span>
                <strong className="text-gray-900">
                  {myShop?.basicInfo?.name || "Not Configured"}
                </strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Membership Tier:</span>
                <strong className="text-[#eb1c24] uppercase">
                  {tier} (Yearly Active)
                </strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100">
                <span className="text-gray-500">Product Upload Quota:</span>
                <strong className="text-gray-900">
                  {totalProducts} / {maxProducts} Products
                </strong>
              </div>
              <div className="flex justify-between py-1.5 gap-4">
                <span className="text-gray-500 shrink-0">Location:</span>
                <strong className="text-gray-900 text-right">
                  {(() => {
                    const addr = myShop?.shopAddress;
                    if (!addr) return "United States";
                    const parts: string[] = [];
                    const collect = (val: unknown) => {
                      if (!val) return;
                      if (typeof val === "string") {
                        const t = val.trim();
                        if (t.startsWith("{") && t.endsWith("}")) {
                          try {
                            collect(JSON.parse(t));
                            return;
                          } catch {}
                        }
                        if (t) parts.push(t);
                      } else if (typeof val === "object") {
                        const o = val as Record<string, unknown>;
                        for (const k of ["streetAddress", "street", "city", "district", "state", "country"]) {
                          if (o[k]) collect(o[k]);
                        }
                      }
                    };
                    collect(addr.city);
                    if (!parts.length) collect(addr);
                    const unique = Array.from(new Set(parts.filter(Boolean)));
                    return unique.length > 0 ? unique.join(", ") : "United States";
                  })()}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
