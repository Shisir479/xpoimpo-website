"use client";

import { useMemo, useState, useEffect } from "react";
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
  Briefcase,
  LucideIcon,
} from "lucide-react";

import {
  useGetAllCategoryQuery,
  type RemoteCategory,
} from "@/redux/featured/category/categoryApi";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import type { IProduct } from "@/types/product";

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
function getArray(obj: unknown, key: string): unknown[] {
  const v = getProp(obj, key);
  return Array.isArray(v) ? v : [];
}

// ─── Icon Mapping by Keyword ─────────────────────────────────────────────────
function getCategoryIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes("hot") || n.includes("trend") || n.includes("deal") || n.includes("popular")) return Flame;
  if (n.includes("elect") || n.includes("tech") || n.includes("gadget") || n.includes("pc") || n.includes("laptop")) return Tv;
  if (n.includes("furn") || n.includes("chair") || n.includes("bed") || n.includes("home")) return Armchair;
  if (n.includes("garm") || n.includes("cloth") || n.includes("fash") || n.includes("dress") || n.includes("wear")) return Shirt;
  if (n.includes("health") || n.includes("beauty") || n.includes("cosmetic") || n.includes("skin")) return Sparkles;
  if (n.includes("bag") || n.includes("handbag") || n.includes("purse") || n.includes("luggage")) return ShoppingBag;
  if (n.includes("baby") || n.includes("kid") || n.includes("mom") || n.includes("toy") || n.includes("child")) return Baby;
  if (n.includes("book") || n.includes("office") || n.includes("paper") || n.includes("stationery")) return BookOpen;
  if (n.includes("cam") || n.includes("photo")) return Camera;
  if (n.includes("phone") || n.includes("mobile") || n.includes("ipad")) return Smartphone;
  if (n.includes("watch") || n.includes("clock")) return Watch;
  if (n.includes("drink") || n.includes("tea") || n.includes("coffee") || n.includes("food") || n.includes("milk")) return Coffee;
  if (n.includes("game") || n.includes("xbox") || n.includes("ps")) return Gamepad2;
  if (n.includes("clock")) return Clock;
  if (n.includes("kitchen") || n.includes("cook")) return Utensils;
  if (n.includes("shoe") || n.includes("footwear")) return Footprints;
  if (n.includes("hat") || n.includes("cap")) return Crown;
  return Tag;
}

// ─── Product Normalizer ─────────────────────────────────────────────────────
type UIProduct = {
  id: string;
  title: string;
  thumb: string;
  categoryTokens: string[];
};

function normalizeProduct(p: IProduct): UIProduct {
  const id = String(p._id || (p as { id?: string }).id || "");
  const title =
    p.description?.name ||
    p.name ||
    (p as { title?: string }).title ||
    "Product";

  const rawThumb =
    p.featuredImg ||
    (Array.isArray(p.gallery) && p.gallery[0]) ||
    "/placeholder.png";

  const tokens: string[] = [];

  // Extract category tokens from brandAndCategories
  const bac = getProp(p, "brandAndCategories");
  if (isRecord(bac)) {
    const cats = getArray(bac, "categories");
    for (const item of cats) {
      if (typeof item === "string") {
        tokens.push(item.trim().toLowerCase());
      } else if (isRecord(item)) {
        const cid = getStr(item, "_id") ?? getStr(item, "id");
        const slug = getStr(item, "slug");
        const nm = getStr(item, "name") ?? getStr(item, "label");
        if (cid) tokens.push(cid.toLowerCase());
        if (slug) tokens.push(slug.toLowerCase());
        if (nm) tokens.push(nm.trim().toLowerCase());
      }
    }
  }

  // Categories flat array
  const flatCats = getArray(p, "categories");
  for (const c of flatCats) {
    if (typeof c === "string") tokens.push(c.trim().toLowerCase());
  }

  return {
    id,
    title,
    thumb: rawThumb,
    categoryTokens: tokens,
  };
}

export default function CategoryRail({
  ssrCategories,
  ssrProducts,
}: {
  ssrCategories?: RemoteCategory[];
  ssrProducts?: IProduct[];
}) {
  const { data: categoryData } = useGetAllCategoryQuery(undefined, {
    skip: !!ssrCategories,
  });
  const rawCategories = ssrCategories ?? categoryData;

  const { data: productsData, isLoading: isProductsLoading } =
    useGetAllProductsQuery(undefined, {
      skip: !!ssrProducts && ssrProducts.length > 0,
    });

  const productsList =
    ssrProducts && ssrProducts.length > 0 ? ssrProducts : productsData;

  // ─── Build Category Tabs ──────────────────────────────────────────────────
  const categoryTabs = useMemo(() => {
    const list = Array.isArray(rawCategories) ? rawCategories : [];
    const formatted = list.map((c) => {
      const id = String(c._id || c.id || c.slug || "");
      const slug = typeof c.slug === "string" ? c.slug : id;
      const label = String(getStr(c, "name") ?? getStr(c, "label") ?? "Category");
      return {
        id: slug || id,
        rawId: id,
        slug,
        label,
        Icon: getCategoryIcon(label),
      };
    });

    // Add "Hot Trending" as the default first category tab
    return [
      {
        id: "hot-trending",
        rawId: "hot-trending",
        slug: "hot-trending",
        label: "Hot Trending",
        Icon: Flame,
      },
      ...formatted,
    ];
  }, [rawCategories]);

  // Active category state - initially first tab is active
  const [activeTabId, setActiveTabId] = useState<string>("hot-trending");

  // Keep first category active if tabs change
  useEffect(() => {
    if (categoryTabs.length > 0 && !categoryTabs.some((t) => t.id === activeTabId)) {
      setActiveTabId(categoryTabs[0].id);
    }
  }, [categoryTabs, activeTabId]);

  // ─── Normalized Products ──────────────────────────────────────────────────
  const normalizedProducts = useMemo<UIProduct[]>(() => {
    if (!Array.isArray(productsList)) return [];
    return productsList.map(normalizeProduct);
  }, [productsList]);

  // ─── Filtered Products for Active Tab ──────────────────────────────────────
  const displayedProducts = useMemo(() => {
    if (activeTabId === "hot-trending") {
      return normalizedProducts.slice(0, 16);
    }

    const currentTab = categoryTabs.find((t) => t.id === activeTabId);
    if (!currentTab) return normalizedProducts.slice(0, 16);

    const tokenMatches = [
      currentTab.id.toLowerCase(),
      currentTab.rawId.toLowerCase(),
      currentTab.slug.toLowerCase(),
      currentTab.label.trim().toLowerCase(),
    ];

    const matched = normalizedProducts.filter((p) =>
      p.categoryTokens.some((t) => tokenMatches.includes(t))
    );

    return matched.slice(0, 16);
  }, [activeTabId, categoryTabs, normalizedProducts]);

  const isLoading = isProductsLoading && (!productsList || productsList.length === 0);

  return (
    <div className="w-full select-none">
      {/* ═══════════════════════════════════════════════════════════════
          HEADER: "Search Trending" Title + Horizontal Category Tabs
      ═══════════════════════════════════════════════════════════════ */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200/90 gap-4 mb-6">
        {/* Left: Title with Red Bottom Line */}
        <div className="relative shrink-0 pb-3">
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight font-sans">
            Search Trending
          </h2>
          <div className="absolute -bottom-px left-0 w-16 sm:w-20 h-[3px] bg-[#eb1c24] rounded-full" />
        </div>

        {/* Right: Horizontally Scrollable Category Tabs */}
        <div className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar scroll-smooth py-1 px-1">
          {categoryTabs.map((tab) => {
            const isActive = activeTabId === tab.id;
            const IconComponent = tab.Icon;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`group relative flex flex-col items-center justify-center gap-1.5 pb-3 transition-all duration-200 cursor-pointer shrink-0 ${
                  isActive ? "text-[#eb1c24]" : "text-gray-700 hover:text-[#eb1c24]"
                }`}
              >
                {/* Category Icon */}
                <IconComponent
                  className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? "text-[#eb1c24] stroke-[2.2px]" : "text-gray-800 group-hover:text-[#eb1c24] stroke-[1.8px]"
                  }`}
                />

                {/* Category Label */}
                <span
                  className={`text-xs sm:text-[13px] whitespace-nowrap transition-colors ${
                    isActive ? "font-bold text-[#eb1c24]" : "font-medium text-gray-700 group-hover:text-[#eb1c24]"
                  }`}
                >
                  {tab.label}
                </span>

                {/* Active Red Bottom Indicator */}
                {isActive && (
                  <div className="absolute -bottom-px inset-x-0 h-[2.5px] bg-[#eb1c24] rounded-t-sm animate-in fade-in zoom-in-95 duration-200" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          PRODUCT GRID: Square Product Cards (Image + Name below)
      ═══════════════════════════════════════════════════════════════ */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 sm:gap-4 lg:gap-5 animate-pulse">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="w-full aspect-square bg-gray-100 rounded-sm" />
              <div className="h-3.5 bg-gray-100 rounded w-3/4 mt-2" />
            </div>
          ))}
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="text-center py-10 text-gray-400 text-sm">
          No products found
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 sm:gap-4 lg:gap-5">
          {displayedProducts.map((p) => {
            const productHref = `/product-details?id=${encodeURIComponent(p.id)}`;

            return (
              <Link
                key={p.id}
                href={productHref}
                className="group flex flex-col items-center cursor-pointer"
              >
                {/* Product Image Square Card */}
                <div className="w-full aspect-square bg-[#f5f5f7] hover:bg-[#ebebee] rounded-sm flex items-center justify-center p-3 relative overflow-hidden transition-all duration-300 group-hover:shadow-md">
                  <Image
                    src={p.thumb}
                    alt={p.title}
                    fill
                    className="object-contain p-2.5 group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12.5vw"
                    unoptimized={p.thumb.startsWith("http")}
                  />
                </div>

                {/* Product Title below */}
                <p
                  className="text-xs sm:text-[13px] font-medium text-gray-800 text-center truncate w-full mt-2.5 group-hover:text-[#eb1c24] transition-colors"
                  title={p.title}
                >
                  {p.title}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
