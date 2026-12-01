"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";
import { useGetAllProductsLimitedQuery } from "@/redux/featured/product/productApi";
import {
  Package,
  PlusCircle,
  Search,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function VendorMyProductsPage() {
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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

  const {
    data: productsData,
    isLoading,
    isFetching,
    refetch,
  } = useGetAllProductsLimitedQuery({ limit: 200 });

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

  const filteredProducts = myProducts.filter((prod: any) => {
    const name = prod.description?.name || "";
    const status = prod.description?.status || "draft";
    const matchesSearch = name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const maxProducts = myShop?.maxProductsLimit || 10;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200/90 shadow-xs">
        <div>
          <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
            Product Management
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            My Wholesale Products ({myProducts.length} / {maxProducts})
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage your listed products, MOQ, pricing visibility, and publishing status
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
            className="text-xs"
          >
            <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
          </Button>
          <Link
            href="/dashboard/vendor-dashboard/add-product"
            className="px-4 py-2 bg-[#eb1c24] hover:bg-[#c71118] text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-xs"
          >
            <PlusCircle size={15} />
            <span>Add New Product</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-xl border border-gray-200/90 shadow-xs">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search your products by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#eb1c24]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
        >
          <option value="all">All Status</option>
          <option value="publish">Published</option>
          <option value="draft">Draft</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-gray-400">
            Loading your products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Package size={36} className="mx-auto text-gray-300" />
            <p className="text-sm font-bold text-gray-700">No products found</p>
            <p className="text-xs text-gray-400">
              Start adding wholesale products to showcase them to buyers.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">MOQ</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {filteredProducts.map((prod: any) => {
                  const status = prod.description?.status || "draft";
                  const price = prod.productInfo?.price;
                  const showPrice = prod.productInfo?.showPrice !== false;
                  const currency = prod.productInfo?.currency || "BDT";
                  const moq = prod.productInfo?.moq || 1;
                  const unit = prod.productInfo?.priceUnit || prod.description?.unit || "Piece";

                  return (
                    <tr key={prod._id} className="hover:bg-gray-50/70 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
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
                          <div className="min-w-0">
                            <p className="font-bold text-gray-900 truncate max-w-[260px]">
                              {prod.description?.name || "Unnamed Product"}
                            </p>
                            <p className="text-[11px] text-gray-400">
                              SKU: {prod.productInfo?.sku || "N/A"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-gray-700">
                        {moq} {unit}
                      </td>
                      <td className="py-3 px-4 font-bold text-gray-900">
                        {showPrice && price
                          ? `${currency} ${price}`
                          : "Contact for Price"}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            status === "publish"
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-3">
                        <Link
                          href={`/dashboard/vendor-dashboard/edit-product/${prod._id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                        >
                          <span>Edit</span>
                        </Link>
                        <Link
                          href={`/product-details?id=${prod._id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#eb1c24] hover:underline"
                        >
                          <span>View</span>
                          <ExternalLink size={12} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
