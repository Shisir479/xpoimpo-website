"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useGetSingleUserQuery } from "@/redux/featured/user/userApi";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";
import { useGetAllProductsLimitedQuery } from "@/redux/featured/product/productApi";
import {
  Store,
  Package,
  PlusCircle,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  ExternalLink,
  ChevronRight,
  Clock,
  Sparkles,
  Users,
} from "lucide-react";

export default function VendorDashboardPage() {
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);

  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id;
  const userEmail = session?.user?.email || currentUser?.email;
  const userName = session?.user?.name || currentUser?.name || "Merchant";

  const { data: userData } = useGetSingleUserQuery(userId as string, {
    skip: !userId,
  });

  const { data: shopsData } = useGetAllShopsQuery(undefined);
  const shops = Array.isArray(shopsData?.data) ? shopsData.data : Array.isArray(shopsData) ? shopsData : [];
  const myShop = shops.find((s: any) => s.vendorId?._id === userId || s.vendorId === userId);

  const { data: productsData } = useGetAllProductsLimitedQuery({ limit: 50 });
  const allProducts = Array.isArray(productsData?.data) ? productsData.data : [];
  const myProducts = myShop ? allProducts.filter((p: any) => p.shopId === myShop._id || p.shopId?._id === myShop._id) : [];

  const tier = myShop?.tier || "Standard";
  const maxProducts = myShop?.maxProductsLimit || 10;
  const productCount = myProducts.length;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-gray-200/90 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-red-50 text-[#eb1c24] border border-red-200">
              👑 {tier.toUpperCase()} TIER MERCHANT
            </span>
            <span className="text-xs text-gray-400 font-medium">Lifetime Activated</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight mt-1.5">
            {myShop?.basicInfo?.name || `${userName}'s Wholesale Store`}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage your B2B wholesale catalog, respond to buyer RFQs, and monitor sourcing leads
          </p>
        </div>

        <div className="flex items-center gap-2">
          {myShop?._id && (
            <Link
              href={`/shops/shop/${myShop._id}`}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
            >
              <span>View Storefront</span>
              <ExternalLink size={13} />
            </Link>
          )}
          <Link
            href="/product-listing"
            className="px-4 py-2 bg-[#eb1c24] hover:bg-[#c71118] text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-xs"
          >
            <PlusCircle size={14} />
            <span>List New Product</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Listed Products</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Package size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 mt-2">
            {productCount} <span className="text-xs font-bold text-gray-400">/ {maxProducts}</span>
          </div>
          <div className="w-full bg-gray-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-[#eb1c24] h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, (productCount / maxProducts) * 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Buyer Inquiries</span>
            <div className="p-2 bg-cyan-50 text-cyan-600 rounded-lg">
              <MessageSquare size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 mt-2">12</div>
          <p className="text-[11px] text-gray-400 mt-0.5">Quotes & RFQ messages received</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Verified Factory Status</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <ShieldCheck size={18} />
            </div>
          </div>
          <div className="text-xl font-black text-emerald-600 mt-2">Active</div>
          <p className="text-[11px] text-gray-400 mt-0.5">Visible to corporate buyers</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Membership Tier</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <Sparkles size={18} />
            </div>
          </div>
          <div className="text-xl font-black text-gray-900 mt-2 capitalize">{tier}</div>
          <p className="text-[11px] text-gray-400 mt-0.5">Lifetime storefront benefits</p>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Inquiries Panel */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
              <MessageSquare size={16} className="text-[#eb1c24]" />
              <span>Latest Buyer Sourcing Inquiries (RFQ)</span>
            </h3>
            <Link href="/rfq-feed" className="text-xs font-bold text-[#eb1c24] hover:underline">
              Browse RFQs
            </Link>
          </div>

          <div className="divide-y divide-gray-100 text-xs">
            <div className="py-2.5 flex items-center justify-between">
              <div>
                <p className="font-bold text-gray-800">5,000 pcs 100% Combed Cotton T-Shirts</p>
                <span className="text-gray-400 text-[11px]">Apex International • 20 mins ago</span>
              </div>
              <Link href="/rfq-feed" className="px-3 py-1 bg-red-50 text-[#eb1c24] rounded-lg font-bold">
                Quote
              </Link>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <div>
                <p className="font-bold text-gray-800">Natural Drum Dyed Cow Crust Leather 1.2mm</p>
                <span className="text-gray-400 text-[11px]">Footwear Enterprise • 1 hour ago</span>
              </div>
              <Link href="/rfq-feed" className="px-3 py-1 bg-red-50 text-[#eb1c24] rounded-lg font-bold">
                Quote
              </Link>
            </div>
          </div>
        </div>

        {/* Storefront Overview Panel */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
              <Store size={16} className="text-indigo-600" />
              <span>Wholesale Store Information</span>
            </h3>
            <Link href="/dashboard/profile" className="text-xs font-bold text-indigo-600 hover:underline">
              Edit Profile
            </Link>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-gray-100">
              <span className="text-gray-500">Business Name:</span>
              <strong className="text-gray-900">{myShop?.basicInfo?.name || "Not Set"}</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-gray-100">
              <span className="text-gray-500">Registered Email:</span>
              <strong className="text-gray-900">{userEmail}</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-gray-100">
              <span className="text-gray-500">Location:</span>
              <strong className="text-gray-900">{myShop?.shopAddress?.city || "Dhaka, Bangladesh"}</strong>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Membership:</span>
              <strong className="text-[#eb1c24] uppercase">{tier} (Lifetime Active)</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
