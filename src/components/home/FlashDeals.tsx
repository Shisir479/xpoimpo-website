"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import type { IProduct } from "@/types/product";

export default function FlashDeals({
  ssrProducts,
}: {
  ssrProducts?: any[];
}) {
  const { data: apiProducts, isLoading: isProductsLoading } =
    useGetAllProductsQuery(undefined, {
      skip: !!ssrProducts && ssrProducts.length > 0,
    });

  const productsList =
    ssrProducts && ssrProducts.length > 0 ? ssrProducts : apiProducts;

  // ─── Live Countdown Timer (e.g. 24h cycle) ──────────────────────────────────
  const [timeLeft, setTimeLeft] = useState({
    days: "02",
    hours: "18",
    minutes: "45",
    seconds: "32",
  });

  useEffect(() => {
    // Calculate target time: end of current 3-day promotion window
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 2);
    targetDate.setHours(23, 59, 59, 999);

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = targetDate.getTime() - now;

      if (difference > 0) {
        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeLeft({
          days: String(d).padStart(2, "0"),
          hours: String(h).padStart(2, "0"),
          minutes: String(m).padStart(2, "0"),
          seconds: String(s).padStart(2, "0"),
        });
      } else {
        setTimeLeft({ days: "00", hours: "00", minutes: "00", seconds: "00" });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  // ─── Normalize Products from API ───────────────────────────────
  const flashProducts = useMemo(() => {
    if (Array.isArray(productsList)) {
      // Find discounted items first
      const discounted = productsList.filter((p: any) => {
        const sale = p.productInfo?.salePrice || p.price;
        const mrp = p.productInfo?.price || p.mrp;
        return mrp && sale && mrp > sale;
      });

      const list = discounted.length > 0 ? discounted : productsList;
      return list.slice(0, 5).map((p: any) => ({
        _id: String(p._id || p.id || ""),
        name: p.description?.name || p.name || "Product",
        image:
          p.featuredImg ||
          (Array.isArray(p.gallery) && p.gallery[0]) ||
          "/placeholder.png",
        price:
          p.productInfo?.salePrice ||
          p.productInfo?.price ||
          p.price ||
          0,
        mrp: p.productInfo?.price || p.mrp || 0,
        rating: p.rating || 5,
        sold: p.sold || 0,
      }));
    }
    return [];
  }, [productsList]);

  const isLoading =
    isProductsLoading && (!productsList || productsList.length === 0);

  return (
    <section className="w-full my-6 sm:my-8 select-none">
      {/* ═══════════════════════════════════════════════════════════════
          HEADER: Title (Left) + Countdown Timer (Center) + View All (Right)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="flex flex-wrap items-center justify-between border-b border-gray-200 pb-2.5 mb-5 gap-3">
        {/* Left: Section Title with Red Active Indicator */}
        <div className="relative">
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight font-sans">
            Flash Deals
          </h2>
          <span className="absolute -bottom-[11px] left-0 w-16 h-[3px] bg-[#eb1c24]" />
        </div>

        {/* Center / Right: Countdown Timer + View All */}
        <div className="flex items-center gap-4 sm:gap-6 ml-auto">
          {/* Countdown Clock */}
          <div className="flex items-center gap-1.5 text-xs sm:text-sm">
            <span className="text-gray-600 font-semibold mr-1">End In:</span>
            <div className="flex items-center gap-1 font-bold text-white">
              <span className="bg-[#eb1c24] px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs sm:text-[13px] min-w-[24px] sm:min-w-[28px] text-center shadow-xs">
                {timeLeft.days}
              </span>
              <span className="bg-[#eb1c24] px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs sm:text-[13px] min-w-[24px] sm:min-w-[28px] text-center shadow-xs">
                {timeLeft.hours}
              </span>
              <span className="bg-[#eb1c24] px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs sm:text-[13px] min-w-[24px] sm:min-w-[28px] text-center shadow-xs">
                {timeLeft.minutes}
              </span>
              <span className="bg-[#eb1c24] px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs sm:text-[13px] min-w-[24px] sm:min-w-[28px] text-center shadow-xs">
                {timeLeft.seconds}
              </span>
            </div>
          </div>

          {/* View All Link */}
          <Link
            href="/deals"
            className="flex items-center gap-0.5 text-xs sm:text-sm font-bold text-gray-600 hover:text-[#eb1c24] transition-colors"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          5-COLUMN PRODUCT GRID (100% Mobile Responsive)
      ═══════════════════════════════════════════════════════════════ */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-md h-64" />
          ))}
        </div>
      ) : flashProducts.length === 0 ? (
        <div className="text-center py-10 text-gray-400 text-sm bg-gray-50 rounded-sm">
          No flash deals available right now
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
          {flashProducts.map((item) => (
            <div key={item._id} className="h-full">
              <ProductCard product={item} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
