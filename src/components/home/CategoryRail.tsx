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

  const productCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    if (Array.isArray(ssrProducts)) {
      for (const p of ssrProducts) {
        const cats = p?.brandAndCategories?.categories || [];
        if (Array.isArray(cats)) {
          for (const c of cats) {
            const cid = typeof c === "object" ? String(c?._id || c?.id || "") : String(c || "");
            if (cid) map[cid] = (map[cid] || 0) + 1;
          }
        }
      }
    }
    return map;
  }, [ssrProducts]);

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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Shop by Category
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Source thousands of wholesale products from trusted global suppliers.
          </p>
        </div>

        <Link
          href="/product-listing"
          className="text-sm font-semibold text-gray-600 hover:text-[#eb1c24] transition-colors shrink-0"
        >
          View all →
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
        <div className="relative">

          <div
            ref={sliderRef}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
          >
            {categories.map((cat) => {
              const Icon = cat.Icon;
              const categoryHref = `/product-listing?category=${encodeURIComponent(cat.slug || cat.id)}`;

              return (
                <Link
                  key={cat.id}
                  href={categoryHref}
                  className="group bg-white rounded-sm border border-gray-200 hover:border-[#eb1c24]/50 hover:shadow-md overflow-hidden flex items-center justify-between h-24 sm:h-32 lg:h-36 transition-all duration-200 cursor-pointer"
                >
                  {/* Left: Category Name & Subtitle */}
                  <div className="p-2.5 sm:p-4 flex-1 min-w-0">
                    <h3 className="text-xs sm:text-base font-bold text-gray-900 group-hover:text-[#eb1c24] transition-colors line-clamp-2">
                      {cat.label}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {productCountMap[cat.id] || 0}{" "}
                      {(productCountMap[cat.id] || 0) === 1 ? "product" : "products"}
                    </p>
                  </div>

                  {/* Right: Category Image */}
                  <div className="w-20 sm:w-32 lg:w-36 h-full bg-gray-50 flex items-center justify-center shrink-0 relative overflow-hidden">
                    {cat.image ? (
                      <Image
                        src={cat.image}
                        alt={cat.label}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="112px"
                        unoptimized
                      />
                    ) : cat.iconUrl ? (
                      <Image
                        src={cat.iconUrl}
                        alt={cat.label}
                        width={44}
                        height={44}
                        className="object-contain w-11 h-11"
                        unoptimized
                      />
                    ) : (
                      <Icon className="w-8 h-8 text-gray-400 group-hover:text-[#eb1c24] transition-colors" />
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}