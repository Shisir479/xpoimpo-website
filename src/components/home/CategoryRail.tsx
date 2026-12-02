"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Flame,
  Tv,
  Armchair,
  Shirt,
  Sparkles,
  ShoppingBag,
  Baby,
  BookOpen,
  Camera,
  Smartphone,
  Watch,
  Coffee,
  Tag,
  Gamepad2,
  Clock,
  Utensils,
  Footprints,
  Crown,
  Grid,
  ChevronLeft,
  ChevronRight,
  LucideIcon,
} from "lucide-react";

import {
  useGetAllCategoryQuery,
  type RemoteCategory,
} from "@/redux/featured/category/categoryApi";

// ─── Safe Record Helpers ─────────────────────────────────────────────────────
function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function getProp(obj: unknown, key: string): unknown {
  return isRecord(obj) ? obj[key] : undefined;
}
function getStr(obj: unknown, key: string): string | undefined {
  const v = getProp(obj, key);
  return typeof v === "string" ? v : undefined;
}

// ─── Icon Mapping by Category Name ──────────────────────────────────────────
function getCategoryIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes("elect") || n.includes("tech") || n.includes("gadget") || n.includes("pc")) return Tv;
  if (n.includes("furn") || n.includes("chair") || n.includes("home")) return Armchair;
  if (n.includes("garm") || n.includes("cloth") || n.includes("fash") || n.includes("dress") || n.includes("apparel")) return Shirt;
  if (n.includes("health") || n.includes("beauty") || n.includes("cosmetic") || n.includes("care")) return Sparkles;
  if (n.includes("bag") || n.includes("luggage")) return ShoppingBag;
  if (n.includes("baby") || n.includes("kid") || n.includes("toy")) return Baby;
  if (n.includes("book") || n.includes("office") || n.includes("paper") || n.includes("stationery")) return BookOpen;
  if (n.includes("phone") || n.includes("mobile")) return Smartphone;
  if (n.includes("food") || n.includes("agro") || n.includes("grain") || n.includes("tea")) return Coffee;
  if (n.includes("shoe") || n.includes("footwear") || n.includes("leather")) return Footprints;
  if (n.includes("jewel") || n.includes("watch") || n.includes("gold")) return Crown;
  return Tag;
}

interface UICategory {
  id: string;
  slug: string;
  label: string;
  image?: string;
  iconUrl?: string;
  Icon: LucideIcon;
}

export default function CategoryRail({
  ssrCategories,
  ssrProducts,
}: {
  ssrCategories?: any[];
  ssrProducts?: any[];
}) {
  const { data: clientCategories, isLoading: isCategoriesLoading } =
    useGetAllCategoryQuery(undefined, {
      skip: Boolean(ssrCategories && ssrCategories.length > 0),
    });

  const rawCategories = useMemo(() => {
    if (ssrCategories && ssrCategories.length > 0) return ssrCategories;
    return clientCategories || [];
  }, [ssrCategories, clientCategories]);

  // Extract clean Category items
  const categories = useMemo<UICategory[]>(() => {
    if (!Array.isArray(rawCategories)) return [];

    return rawCategories
      .map((cat: any) => {
        const id = cat._id || cat.id || cat.slug || "";
        const slug = cat.slug || id;
        const label = cat.name || cat.label || "Category";
        const image = cat.image || cat.bannerImg || "";
        const iconUrl = cat.icon?.url || (typeof cat.icon === "string" ? cat.icon : undefined);
        const Icon = getCategoryIcon(label);

        return {
          id,
          slug,
          label,
          image,
          iconUrl,
          Icon,
        };
      })
      .filter((c) => Boolean(c.label));
  }, [rawCategories]);

  const isLoading = isCategoriesLoading && (!rawCategories || rawCategories.length === 0);
  const sliderRef = useRef<HTMLDivElement>(null);

  const scrollCategories = (direction: -1 | 1) => {
    const el = sliderRef.current;
    if (!el) return;
    const gap = parseFloat(getComputedStyle(el).columnGap || "12") || 12;
    const step = el.clientWidth + gap;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <div className="w-full select-none space-y-4">
      {/* ── Section Header ── */}
      <div className="flex items-center justify-between border-b border-gray-200/80 pb-3">
        <div>
          <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
            Wholesale Markets
          </span>
          <h2 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight">
            Browse Sourcing Categories
          </h2>
        </div>

        <Link
          href="/product-listing"
          className="text-xs sm:text-sm font-bold text-gray-600 hover:text-[#eb1c24] flex items-center gap-1 transition"
        >
          <span>All Categories</span>
          <ChevronRight size={15} />
        </Link>
      </div>

      {/* ── Category Cards: Mobile 3-card swipeable slider, Desktop grid ── */}
      {isLoading ? (
        <div className="flex gap-3 overflow-hidden sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 sm:gap-4 animate-pulse px-4 sm:px-0">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="flex-shrink-0 w-[calc((100%-24px)/3)] sm:w-auto flex flex-col items-center justify-center space-y-2 sm:bg-white sm:rounded-xl sm:border sm:border-gray-200 sm:p-4 sm:h-28"
            >
              <div className="w-full max-w-[78px] aspect-square sm:max-w-none sm:w-12 sm:h-12 sm:aspect-auto rounded-xl sm:rounded-full bg-gray-100" />
              <div className="h-3 w-14 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">
          No categories found
        </div>
      ) : (
        <div className="relative px-4 sm:px-0">
          {categories.length > 3 && (
            <>
              <button
                type="button"
                onClick={() => scrollCategories(-1)}
                aria-label="Previous categories"
                className="sm:hidden absolute left-0 top-[38%] -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#eb1c24] hover:bg-[#c71118] text-white shadow-md flex items-center justify-center transition active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollCategories(1)}
                aria-label="Next categories"
                className="sm:hidden absolute right-0 top-[38%] -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#eb1c24] hover:bg-[#c71118] text-white shadow-md flex items-center justify-center transition active:scale-95 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          <div
            ref={sliderRef}
            className="flex gap-3 overflow-x-auto scroll-smooth snap-x snap-mandatory sm:snap-none no-scrollbar sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 sm:gap-4 sm:overflow-visible"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {categories.map((cat) => {
              const Icon = cat.Icon;
              const categoryHref = `/product-listing?category=${encodeURIComponent(cat.slug || cat.id)}`;

              return (
                <Link
                  key={cat.id}
                  href={categoryHref}
                  className="group flex-shrink-0 snap-start w-[calc((100%-24px)/3)] sm:w-auto flex flex-col items-center justify-start sm:justify-center text-center sm:bg-white sm:hover:bg-red-50/30 sm:rounded-xl sm:border sm:border-gray-200/90 sm:hover:border-[#eb1c24]/50 sm:p-4 transition-all duration-200 sm:hover:shadow-md cursor-pointer"
                >
                  {/* Category Icon or Image */}
                  <div className="w-full max-w-[78px] aspect-square sm:max-w-none sm:w-14 sm:h-14 sm:aspect-auto rounded-xl sm:rounded-full bg-white sm:bg-gray-50 sm:group-hover:bg-white flex items-center justify-center mb-1 sm:mb-2.5 transition-colors overflow-hidden border border-gray-200/70 sm:border-gray-100 shadow-xs relative">
                    {cat.image ? (
                      <Image
                        src={cat.image}
                        alt={cat.label}
                        fill
                        className="object-contain p-1.5 sm:p-0 sm:object-cover group-hover:scale-110 transition-transform duration-300"
                        sizes="(max-width: 640px) 78px, 56px"
                        unoptimized
                      />
                    ) : cat.iconUrl ? (
                      <Image
                        src={cat.iconUrl}
                        alt={cat.label}
                        width={32}
                        height={32}
                        className="object-contain w-8 h-8 sm:w-[30px] sm:h-[30px]"
                        unoptimized
                      />
                    ) : (
                      <Icon className="w-6 h-6 text-gray-700 group-hover:text-[#eb1c24] transition-colors" />
                    )}
                  </div>

                  {/* Category Name */}
                  <span className="text-[11px] sm:text-[13px] font-semibold sm:font-bold text-gray-800 group-hover:text-[#eb1c24] transition-colors line-clamp-1 max-w-full px-0.5">
                    {cat.label}
                  </span>

                  <span className="hidden sm:inline text-[10px] text-gray-400 mt-0.5 group-hover:text-red-500 transition-colors">
                    Explore Hub
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}