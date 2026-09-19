"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Flame,
  Search,
  SlidersHorizontal,
  ChevronDown,
  X,
  Clock,
  Sparkles,
  Zap,
  Percent,
  TrendingDown,
  ShieldCheck,
  Truck,
  RotateCcw,
  Award,
  Home,
  ChevronRight,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import { useGetAllCategoryQuery } from "@/redux/featured/category/categoryApi";
import ProductCard from "@/components/product/ProductCard";
import type { IProduct } from "@/types/product";

type DealTab = "all" | "flash" | "mega" | "under300" | "under500";
type SortOption = "discount" | "price_asc" | "price_desc" | "newest";

export default function DealsPage() {
  const { data: rawProducts, isLoading: isProductsLoading } =
    useGetAllProductsQuery();
  const { data: categories, isLoading: isCategoriesLoading } =
    useGetAllCategoryQuery();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeTab, setActiveTab] = useState<DealTab>("all");
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>("discount");
  const [displayedCount, setDisplayedCount] = useState<number>(15);

  // ─── Real-Time Countdown Timer (Resets each midnight) ─────────────────────
  const [timeLeft, setTimeLeft] = useState({
    hours: 12,
    minutes: 30,
    seconds: 45,
  });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      const diff = Math.max(0, endOfDay.getTime() - now.getTime());

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // ─── Extract & Normalize Category List ─────────────────────────────────────
  const categoryList = useMemo(() => {
    const list = ["All"];
    if (Array.isArray(categories)) {
      categories.forEach((cat: any) => {
        const name = cat?.name || cat?.label || cat?.title;
        if (name && !list.includes(name)) {
          list.push(name);
        }
      });
    }
    return list;
  }, [categories]);

  // ─── Normalize Products with Computed Deal Stats ───────────────────────────
  const normalizedProducts = useMemo(() => {
    if (!Array.isArray(rawProducts)) return [];

    return rawProducts.map((p: any) => {
      const salePrice = Number(
        p?.productInfo?.salePrice ||
          p?.salePrice ||
          p?.price ||
          p?.productInfo?.price ||
          0
      );
      const regularPrice = Number(
        p?.productInfo?.price || p?.mrp || (salePrice > 0 ? salePrice * 1.25 : 0)
      );

      const hasDirectDiscount = regularPrice > salePrice && salePrice > 0;
      const discountPct = hasDirectDiscount
        ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
        : 0;

      const categoryName =
        p?.brandAndCategories?.categories?.[0]?.name ||
        p?.category?.name ||
        p?.category ||
        "General";

      return {
        ...p,
        _computedSalePrice: salePrice,
        _computedRegularPrice: regularPrice,
        _computedDiscountPct: discountPct,
        _computedCategoryName: String(categoryName),
      };
    });
  }, [rawProducts]);

  // ─── Filter & Sort Deals ───────────────────────────────────────────────────
  const filteredDeals = useMemo(() => {
    let list = [...normalizedProducts];

    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((p) => {
        const name = (
          p?.description?.name ||
          p?.name ||
          p?.title ||
          ""
        ).toLowerCase();
        const cat = p._computedCategoryName.toLowerCase();
        return name.includes(q) || cat.includes(q);
      });
    }

    // 2. Category Filter
    if (selectedCategory !== "All") {
      list = list.filter((p) =>
        p._computedCategoryName
          .toLowerCase()
          .includes(selectedCategory.toLowerCase())
      );
    }

    // 3. Deal Tab Filters
    if (activeTab === "flash") {
      list = list.filter(
        (p) => p._computedDiscountPct >= 15 || p.isFlashDeal || p.flashDeal
      );
    } else if (activeTab === "mega") {
      list = list.filter((p) => p._computedDiscountPct >= 20);
    } else if (activeTab === "under300") {
      list = list.filter((p) => p._computedSalePrice <= 300);
    } else if (activeTab === "under500") {
      list = list.filter((p) => p._computedSalePrice <= 500);
    }

    // 4. Minimum Discount Filter
    if (minDiscount > 0) {
      list = list.filter((p) => p._computedDiscountPct >= minDiscount);
    }

    // 5. Sorting
    switch (sortBy) {
      case "discount":
        list.sort((a, b) => b._computedDiscountPct - a._computedDiscountPct);
        break;
      case "price_asc":
        list.sort((a, b) => a._computedSalePrice - b._computedSalePrice);
        break;
      case "price_desc":
        list.sort((a, b) => b._computedSalePrice - a._computedSalePrice);
        break;
      case "newest":
        list.sort((a, b) => {
          const tA = new Date(a.createdAt || 0).getTime();
          const tB = new Date(b.createdAt || 0).getTime();
          return tB - tA;
        });
        break;
      default:
        break;
    }

    return list;
  }, [
    normalizedProducts,
    searchQuery,
    selectedCategory,
    activeTab,
    minDiscount,
    sortBy,
  ]);

  const displayedProducts = useMemo(() => {
    return filteredDeals.slice(0, displayedCount);
  }, [filteredDeals, displayedCount]);

  const hasMore = displayedCount < filteredDeals.length;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setActiveTab("all");
    setMinDiscount(0);
    setSortBy("discount");
  };

  const padZero = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="min-h-screen bg-slate-50/60 text-gray-900 pb-20 font-sans">
      {/* ═══════════════════════════════════════════════════════════════
          BREADCRUMB
      ═══════════════════════════════════════════════════════════════ */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 font-medium">
            <Link
              href="/"
              className="flex items-center gap-1.5 hover:text-[#eb1c24] transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-gray-900 font-semibold">
              Hot Deals & Special Offers
            </span>
          </nav>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          HERO BANNER WITH LIVE COUNTDOWN TIMER
      ═══════════════════════════════════════════════════════════════ */}
      <section className="relative bg-gradient-to-r from-red-600 via-[#eb1c24] to-red-700 text-white overflow-hidden py-10 sm:py-14">
        {/* Glow ambient decorations */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            {/* Left Header Title & Subtitle */}
            <div className="max-w-xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                <Flame className="w-4 h-4 text-amber-300 animate-pulse" />
                <span>Limited Time Mega Savings</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight drop-shadow-sm leading-tight">
                Today&apos;s Hottest Deals
              </h1>

              <p className="text-sm sm:text-base text-red-100 font-medium leading-relaxed">
                Enjoy massive discounts, exclusive bundles, and super savings on your favorite teas, drinks, snacks, and daily groceries.
              </p>
            </div>

            {/* Right Live Deal Timer Card */}
            <div className="bg-white/10 backdrop-blur-md p-5 sm:p-6 rounded-3xl border border-white/20 shadow-2xl flex flex-col sm:flex-row items-center gap-5">
              <div className="text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs font-bold uppercase tracking-wider text-red-200">
                  <Clock className="w-4 h-4 text-amber-300" />
                  <span>Daily Deals Expire In</span>
                </div>
                <div className="text-xs text-white/80 mt-0.5">
                  Grab items before stock runs out!
                </div>
              </div>

              {/* Countdown Numbers */}
              <div className="flex items-center gap-2">
                <div className="flex flex-col items-center bg-white text-gray-900 px-3 py-2 rounded-2xl min-w-[56px] shadow-md">
                  <span className="text-xl sm:text-2xl font-black font-mono leading-none text-[#eb1c24]">
                    {padZero(timeLeft.hours)}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-gray-400 mt-1">
                    Hours
                  </span>
                </div>
                <span className="text-xl font-bold text-white">:</span>
                <div className="flex flex-col items-center bg-white text-gray-900 px-3 py-2 rounded-2xl min-w-[56px] shadow-md">
                  <span className="text-xl sm:text-2xl font-black font-mono leading-none text-[#eb1c24]">
                    {padZero(timeLeft.minutes)}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-gray-400 mt-1">
                    Mins
                  </span>
                </div>
                <span className="text-xl font-bold text-white">:</span>
                <div className="flex flex-col items-center bg-white text-gray-900 px-3 py-2 rounded-2xl min-w-[56px] shadow-md">
                  <span className="text-xl sm:text-2xl font-black font-mono leading-none text-[#eb1c24]">
                    {padZero(timeLeft.seconds)}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-gray-400 mt-1">
                    Secs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          INTERACTIVE FILTERS, TABS & CONTROLS BAR
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xl border border-gray-200/90 space-y-4">
          {/* Top Row: Deal Type Tabs & Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Deal Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  activeTab === "all"
                    ? "bg-[#eb1c24] text-white shadow-md shadow-red-500/20"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>All Deals</span>
              </button>

              <button
                onClick={() => setActiveTab("flash")}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  activeTab === "flash"
                    ? "bg-[#eb1c24] text-white shadow-md shadow-red-500/20"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>Flash Deals</span>
              </button>

              <button
                onClick={() => setActiveTab("mega")}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  activeTab === "mega"
                    ? "bg-[#eb1c24] text-white shadow-md shadow-red-500/20"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <Percent className="w-3.5 h-3.5" />
                <span>Mega Discounts (≥20%)</span>
              </button>

              <button
                onClick={() => setActiveTab("under300")}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  activeTab === "under300"
                    ? "bg-[#eb1c24] text-white shadow-md shadow-red-500/20"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <TrendingDown className="w-3.5 h-3.5" />
                <span>Under ৳300</span>
              </button>

              <button
                onClick={() => setActiveTab("under500")}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  activeTab === "under500"
                    ? "bg-[#eb1c24] text-white shadow-md shadow-red-500/20"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <TrendingDown className="w-3.5 h-3.5" />
                <span>Under ৳500</span>
              </button>
            </div>

            {/* Keyword Search Input */}
            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search deals & products..."
                className="w-full bg-gray-50 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 pl-10 pr-9 py-2.5 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#eb1c24]/20 focus:border-[#eb1c24]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Middle Row: Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-t border-gray-100 pt-3">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              Category:
            </span>
            {categoryList.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    isSelected
                      ? "bg-gray-900 text-white shadow-sm"
                      : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200/80"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Bottom Row: Min Discount Filter & Sorting */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-3 text-xs">
            {/* Quick %OFF Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-gray-500 mr-1">Discount:</span>
              {[0, 10, 20, 30, 40].map((d) => (
                <button
                  key={d}
                  onClick={() => setMinDiscount(d)}
                  className={`px-3 py-1 rounded-lg font-bold transition-all ${
                    minDiscount === d
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200/80"
                  }`}
                >
                  {d === 0 ? "Any Discount" : `≥ ${d}% OFF`}
                </button>
              ))}
            </div>

            {/* Results Count & Sort Dropdown */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              <span className="text-gray-500 font-medium">
                Showing <strong className="text-gray-900 font-bold">{displayedProducts.length}</strong> of{" "}
                <strong className="text-gray-900 font-bold">{filteredDeals.length}</strong> deals
              </span>

              <div className="flex items-center gap-1.5">
                <span className="text-gray-500 font-medium">Sort:</span>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="appearance-none bg-gray-50 border border-gray-200 text-gray-900 text-xs font-semibold rounded-xl pl-3 pr-8 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#eb1c24]/20 cursor-pointer"
                  >
                    <option value="discount">Biggest Discount</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="newest">Newest First</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          MAIN PRODUCT DEALS GRID (100% Responsive, 2 cols on mobile)
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {isProductsLoading || isCategoriesLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-gray-200/80 p-3 h-[280px] sm:h-[340px] animate-pulse"
              />
            ))}
          </div>
        ) : filteredDeals.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300 p-8">
            <div className="w-16 h-16 bg-red-50 text-[#eb1c24] rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Flame className="w-8 h-8" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-900">
              No matching deals found
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto mt-1">
              We couldn&apos;t find any promotional deals matching your selected criteria. Try resetting filters to explore all available offers.
            </p>
            <Button
              onClick={resetFilters}
              className="mt-5 bg-[#eb1c24] hover:bg-red-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md"
            >
              Reset All Filters
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
              {displayedProducts.map((product) => (
                <ProductCard key={product._id || product.id} product={product} />
              ))}
            </div>

            {/* Load More Pagination Button */}
            {hasMore && (
              <div className="flex flex-col items-center justify-center mt-12 gap-2">
                <Button
                  onClick={() => setDisplayedCount((prev) => prev + 15)}
                  className="bg-[#eb1c24] hover:bg-red-700 text-white font-bold text-xs sm:text-sm px-8 py-3 rounded-2xl shadow-lg transition-all"
                >
                  Load More Deals ({filteredDeals.length - displayedProducts.length} remaining)
                </Button>
                <span className="text-[11px] text-gray-400">
                  Showing {displayedProducts.length} of {filteredDeals.length} deals
                </span>
              </div>
            )}
          </>
        )}
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          DEAL ASSURANCE TRUST PILLARS
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
        <div className="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-10 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-widest">
              Rongmaya Assurance
            </span>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-gray-900 mt-1">
              Why Shop Our Daily Deals?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#eb1c24] flex items-center justify-center shrink-0">
                <Percent className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">
                  Genuine Discounts
                </h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Real price drops and verified percentage savings on authentic products.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">
                  Fast Doorstep Delivery
                </h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Express 30-45 min local delivery to keep your orders fresh and crisp.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">
                  100% Quality Guaranteed
                </h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Carefully packed, hygienic ingredients with fresh expiration dates.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">
                  7-Day Return Policy
                </h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Hassle-free replacement or refund for damaged or incorrect deliveries.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
