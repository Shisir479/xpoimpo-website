"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { selectWishlistItems } from "@/redux/featured/wishlist/wishlistSlice";
import { Button } from "@/components/ui/button";
import {
  MessageSquare,
  Sparkles,
  Heart,
  Send,
  RefreshCw,
  PlusCircle,
  ExternalLink,
  ChevronRight,
  Building2,
  Package,
} from "lucide-react";

export default function BuyerDashboardPage() {
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const wishlistItems = useAppSelector(selectWishlistItems);
  const [filter, setFilter] = useState("all");
  const [myRfqs, setMyRfqs] = useState<any[]>([]);
  const [loadingRfqs, setLoadingRfqs] = useState(true);

  const reduxToken = useAppSelector((state: any) => state.auth?.token);
  const token =
    reduxToken ||
    (session as any)?.accessToken ||
    (session as any)?.user?.accessToken;

  const userName = session?.user?.name || currentUser?.name || "Buyer";
  const userEmail = session?.user?.email || currentUser?.email || "";

  useEffect(() => {
    async function loadMyRfqs() {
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
        const list = Array.isArray(json?.data) ? json.data : [];
        setMyRfqs(list);
      } catch {
        setMyRfqs([]);
      } finally {
        setLoadingRfqs(false);
      }
    }
    loadMyRfqs();
  }, [token]);

  const totalQuotes = myRfqs.reduce(
    (sum, r) => sum + (Number(r.proposalsCount) || 0),
    0
  );

  const buyerStats = [
    {
      title: "Total RFQs Posted",
      value: myRfqs.length,
      icon: <MessageSquare className="w-5 h-5 text-blue-600" />,
      bg: "bg-blue-50 text-blue-700 border-blue-200",
      description: "Your wholesale buying requests",
    },
    {
      title: "Quotes Received",
      value: totalQuotes,
      icon: <Send className="w-5 h-5 text-cyan-600" />,
      bg: "bg-cyan-50 text-cyan-700 border-cyan-200",
      description: "Supplier proposals & offers",
    },
    {
      title: "Sourcing Wishlist",
      value: Array.isArray(wishlistItems) ? wishlistItems.length : 0,
      icon: <Heart className="w-5 h-5 text-rose-600" />,
      bg: "bg-rose-50 text-rose-700 border-rose-200",
      description: "Saved wholesale products",
    },
  ];

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto">
      {/* ── Top Header & Filter Row ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/90 shadow-xs">
        <div>
          <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
            B2B BUYER SOURCING PORTAL
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight mt-0.5">
            Welcome back, {userName}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage your wholesale buying requests (RFQs), supplier quotes, and saved products
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {["all", "daily", "weekly", "monthly", "yearly"].map((f) => (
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

          <Link
            href="/rfq-feed"
            className="px-4 py-1.5 bg-[#eb1c24] hover:bg-[#c71118] text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5 shadow-xs ml-1"
          >
            <PlusCircle size={14} />
            <span>Post New RFQ</span>
          </Link>
        </div>
      </div>

      {/* ── Buyer Sourcing Statistics ── */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-blue-600" />
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            Buyer Sourcing Statistics
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {buyerStats.map((card, i) => (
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

      {/* ── Recent Activity Cards ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Buying Requests */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs flex flex-col justify-between overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-red-50 text-[#eb1c24]">
                <MessageSquare size={16} />
              </div>
              <h3 className="font-bold text-sm text-gray-900">
                My Recent Buying Requests (RFQs)
              </h3>
            </div>
            <Link
              href="/rfq-feed"
              className="text-xs text-[#eb1c24] hover:underline font-semibold flex items-center gap-0.5"
            >
              <span>View All RFQs</span>
              <ChevronRight size={13} />
            </Link>
          </div>

          {loadingRfqs ? (
            <div className="p-8 text-center text-xs text-gray-400">
              Loading your RFQs...
            </div>
          ) : myRfqs.length === 0 ? (
            <div className="p-8 text-center space-y-2 flex-1 flex flex-col items-center justify-center">
              <Package size={28} className="text-gray-300" />
              <p className="text-xs font-bold text-gray-700">No active RFQs yet</p>
              <p className="text-[11px] text-gray-400">
                Post a buying request to receive wholesale quotes directly from verified factories.
              </p>
              <Link
                href="/rfq-feed"
                className="mt-2 px-4 py-1.5 bg-red-50 text-[#eb1c24] hover:bg-[#eb1c24] hover:text-white rounded-lg text-xs font-bold transition"
              >
                Post Buying Request
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 flex-1">
              {myRfqs.slice(0, 5).map((rfq: any) => (
                <div key={rfq._id} className="p-3.5 hover:bg-gray-50/70 transition flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 truncate">{rfq.title}</p>
                    <p className="text-[11px] text-gray-400">
                      {rfq.quantity} {rfq.unit || "Pcs"} • {rfq.proposalsCount || 0} Quotes
                    </p>
                  </div>
                  <Link
                    href="/rfq-feed"
                    className="text-xs font-bold text-[#eb1c24] hover:underline shrink-0"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Company & Sourcing Profile */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs flex flex-col justify-between overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                <Building2 size={16} />
              </div>
              <h3 className="font-bold text-sm text-gray-900">
                Buyer Account & Profile
              </h3>
            </div>
            <Link
              href="/dashboard/buyer-dashboard/company-profile"
              className="text-xs text-indigo-600 hover:underline font-semibold flex items-center gap-0.5"
            >
              <span>Edit Profile</span>
              <ChevronRight size={13} />
            </Link>
          </div>

          <div className="p-4 space-y-3 text-xs flex-1">
            <div className="flex justify-between py-1.5 border-b border-gray-100">
              <span className="text-gray-500">Representative Name:</span>
              <strong className="text-gray-900">{userName}</strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-gray-100">
              <span className="text-gray-500">Email Address:</span>
              <strong className="text-gray-900">{userEmail}</strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-gray-100">
              <span className="text-gray-500">Account Type:</span>
              <strong className="text-[#eb1c24] uppercase">B2B Buyer</strong>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-gray-500">Saved Wishlist Items:</span>
              <strong className="text-gray-900">
                {Array.isArray(wishlistItems) ? wishlistItems.length : 0} Products
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
