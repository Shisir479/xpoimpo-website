"use client";

import { useMemo } from "react";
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

      {/* ── Category Cards Grid ── */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 sm:gap-4 animate-pulse">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col items-center justify-center space-y-2 h-28"
            >
              <div className="w-12 h-12 rounded-full bg-gray-100" />
              <div className="h-3 w-16 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">
          No categories found
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 sm:gap-4">
          {categories.map((cat) => {
            const Icon = cat.Icon;
            const categoryHref = `/product-listing?category=${encodeURIComponent(cat.slug || cat.id)}`;

            return (
              <Link
                key={cat.id}
                href={categoryHref}
                className="group bg-white hover:bg-red-50/30 rounded-xl border border-gray-200/90 hover:border-[#eb1c24]/50 p-4 flex flex-col items-center justify-center text-center transition-all duration-200 hover:shadow-md cursor-pointer"
              >
                {/* Category Icon or Image */}
                <div className="w-14 h-14 rounded-full bg-gray-50 group-hover:bg-white flex items-center justify-center mb-2.5 transition-colors overflow-hidden border border-gray-100 shadow-xs relative">
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt={cat.label}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-300"
                      sizes="56px"
                      unoptimized
                    />
                  ) : cat.iconUrl ? (
                    <Image
                      src={cat.iconUrl}
                      alt={cat.label}
                      width={30}
                      height={30}
                      className="object-contain"
                      unoptimized
                    />
                  ) : (
                    <Icon className="w-6 h-6 text-gray-700 group-hover:text-[#eb1c24] transition-colors" />
                  )}
                </div>

                {/* Category Name */}
                <span className="text-xs sm:text-[13px] font-bold text-gray-800 group-hover:text-[#eb1c24] transition-colors line-clamp-1 max-w-full">
                  {cat.label}
                </span>

                <span className="text-[10px] text-gray-400 mt-0.5 group-hover:text-red-500 transition-colors">
                  Explore Hub
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}