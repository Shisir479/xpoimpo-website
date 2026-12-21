/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import Image from "next/image";

export default function ShopsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  // fetch shops from API
  const { data: shopsData = [], isLoading, isError } = useGetAllShopsQuery();
  const { data: allProducts = [] } = useGetAllProductsQuery();

  // debug
  useEffect(() => {
  }, [shopsData]);

  if (isLoading) {
    return <p className="text-gray-500 text-sm">Loading shops...</p>;
  }
  if (isError) {
    return <p className="text-red-500 text-sm">Failed to load shops.</p>;
  }

  // Filter shops (hide inactive and preserve backend sortOrder -> isFeaturedShop -> createdAt)
  const shopList = Array.isArray(shopsData)
    ? shopsData
    : Array.isArray((shopsData as any)?.data)
    ? (shopsData as any).data
    : [];

  const filteredShops = shopList.filter((shop: any) => {
    if (shop?.status === "inactive") return false;
    const name = shop?.basicInfo?.name?.toLowerCase?.() || "";
    const address = shop?.shopAddress
      ? `${shop.shopAddress.streetAddress} ${shop.shopAddress.city} ${shop.shopAddress.state} ${shop.shopAddress.country}`.toLowerCase()
      : "";

    return (
      name.includes(searchTerm.toLowerCase()) ||
      address.includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Search Bar */}
      <div className="flex items-center bg-gray-100 rounded-full px-4 py-2">
        <Search className="w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search shop..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent border-none outline-none px-2 flex-1"
        />
      </div>

      {/* Shops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredShops.length > 0 ? (
          filteredShops.map((shop: any, idx: number) => (
            <div
              key={shop._id || idx}
              className="border rounded-xl p-4 shadow-sm hover:shadow-md transition"
            >
              {/* Top Row */}
              <div className="flex items-center gap-3">
                <Image
                  src={shop?.logo || "/placeholder.png"}
                  alt={shop?.basicInfo?.name || "Shop Logo"}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-[16px] font-bold">
                      {shop?.basicInfo?.name ?? "Unnamed Shop"}
                    </h3>
                    {shop?.isFeaturedShop && (
                      <Badge className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-50 inline-flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        Top Vendor
                      </Badge>
                    )}
                    <Badge
                      variant="secondary"
                      className={`text-xs capitalize ${shop?.status === "active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-gray-100 text-gray-600"
                        }`}
                    >
                      {shop?.status ?? "pending"}
                    </Badge>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-xs bg-[#FFF7ED] px-[11px] py-[3px]"
                  >
                    SINCE {new Date(shop?.createdAt).getFullYear()}
                  </Badge>
                </div>
              </div>

              {/* Description */}
              <p className="mt-2 text-xs text-[#000000] line-clamp-2">
                {shop?.basicInfo?.description ?? "No description available"}
              </p>

              {/* Products & Rating */}
              <div className="mt-3 space-y-1 text-sm">
                <p className="flex justify-between">
                  <span className="text-xs text-[#64748B]">Products</span>
                  <span className="font-bold text-gray-900">
                    {Array.isArray(allProducts)
                      ? allProducts.filter(
                        (p: any) =>
                          String(p.shopId?._id || p.shopId) === String(shop?._id)
                      ).length
                      : Array.isArray(shop?.products)
                        ? shop.products.length
                        : 0}
                  </span>
                </p>
              </div>

              {/* Address */}
              <div className="flex gap-1 text-xs text-gray-500 mt-2">
                <MapPin className="w-5 h-5 text-gray-400" />
                <p>
                  {(() => {
                    if (!shop?.shopAddress) return "Unknown";
                    let cityStr = shop.shopAddress.city || "";
                    if (typeof cityStr === "object") {
                      cityStr = [cityStr.streetAddress, cityStr.district].filter(Boolean).join(", ");
                    } else if (typeof cityStr === "string" && cityStr.trim().startsWith("{")) {
                      try {
                        const parsed = JSON.parse(cityStr);
                        cityStr = [parsed.streetAddress, parsed.district].filter(Boolean).join(", ");
                      } catch {}
                    }
                    return [shop.shopAddress.streetAddress, cityStr, shop.shopAddress.country]
                      .filter(Boolean)
                      .join(", ");
                  })()}
                </p>
              </div>

              {/* Button */}
              <Link
                href={`/product-listing?shopId=${shop?._id || ""}&shopName=${encodeURIComponent(shop?.basicInfo?.name || "Shop")}`}
              >
                <Button
                  className="mt-4 w-full bg-red-50 text-[#eb1c24] hover:bg-[#eb1c24] hover:text-white font-bold transition"
                  variant="default"
                >
                  Visit Shop
                </Button>
              </Link>
            </div>
          ))
        ) : (
          <p className="text-gray-500 text-sm">No shops found.</p>
        )}
      </div>
    </div>
  );
}
