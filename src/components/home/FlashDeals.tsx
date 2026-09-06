"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import type { IProduct } from "@/types/product";

// ─── Realistic Fallback Products from Screenshot ─────────────────────────────
const SAMPLE_FLASH_DEALS = [
  {
    _id: "flash-1",
    name: "Microsoft Xbox One S Controller – Gears 5 Kait Diaz",
    image: "https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=500&q=80",
    price: 10900,
    mrp: 13900,
    rating: 5,
    sold: 8,
  },
  {
    _id: "flash-2",
    name: "Hair Remover Shaver with Extra Replacement Head (Blue)",
    image: "https://images.unsplash.com/photo-1584990347449-399b662d51b3?w=500&q=80",
    price: 1490,
    mrp: 2900,
    rating: 4.8,
    sold: 4,
  },
  {
    _id: "flash-3",
    name: "Swiss Beauty Ultimate 9 Color Eyeshadow Palette",
    image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=500&q=80",
    price: 1060,
    mrp: 1400,
    rating: 4.9,
    sold: 2,
  },
  {
    _id: "flash-4",
    name: "Prestige Delight Electric Rice Cooker 1.8-2 (700 watts)",
    image: "https://images.unsplash.com/photo-1544233726-9f1d2b27be8b?w=500&q=80",
    price: 11700,
    mrp: 15900,
    rating: 4.7,
    sold: 3,
  },
  {
    _id: "flash-5",
    name: "Skincare 101: The Only Products You Need To Get Good Skin",
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80",
    price: 1060,
    mrp: 1350,
    rating: 5,
    sold: 1,
  },
];

export default function FlashDeals() {
  const { data: apiProducts } = useGetAllProductsQuery();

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

  // ─── Normalize Products from API or Fallback ───────────────────────────────
  const flashProducts = useMemo(() => {
    if (Array.isArray(apiProducts) && apiProducts.length >= 5) {
      // Find discounted items first
      const discounted = apiProducts.filter((p: any) => {
        const sale = p.productInfo?.salePrice || p.price;
        const mrp = p.productInfo?.price || p.mrp;
        return mrp && sale && mrp > sale;
      });

      const list = discounted.length >= 5 ? discounted : apiProducts;
      return list.slice(0, 5).map((p: any) => ({
        _id: String(p._id || p.id || ""),
        name: p.description?.name || p.name || "Product",
        image: p.featuredImg || (Array.isArray(p.gallery) && p.gallery[0]) || "/placeholder.png",
        price: p.productInfo?.salePrice || p.productInfo?.price || p.price || 0,
        mrp: p.productInfo?.price || p.mrp || 0,
        rating: p.rating || 5,
        sold: p.sold || Math.floor(Math.random() * 8) + 1,
      }));
    }
    return SAMPLE_FLASH_DEALS;
  }, [apiProducts]);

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
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
        {flashProducts.map((item) => (
          <div key={item._id} className="h-full">
            <ProductCard product={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
