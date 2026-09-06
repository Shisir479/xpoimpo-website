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

// ─── Sample Trending Products (Fallback if DB has fewer products) ───────────
const SAMPLE_FALLBACKS = [
  { id: "sample-1", title: "Camera", thumb: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80" },
  { id: "sample-2", title: "Phone", thumb: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80" },
  { id: "sample-3", title: "Ipad Pro", thumb: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&q=80" },
  { id: "sample-4", title: "PC & Laptop", thumb: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&q=80" },
  { id: "sample-5", title: "Spelt Hoodie", thumb: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400&q=80" },
  { id: "sample-6", title: "Footwear", thumb: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80" },
  { id: "sample-7", title: "Fashion Hat", thumb: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400&q=80" },
  { id: "sample-8", title: "Luggage Bag", thumb: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80" },
  { id: "sample-9", title: "Cosmetics", thumb: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&q=80" },
  { id: "sample-10", title: "Xbox", thumb: "https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=400&q=80" },
  { id: "sample-11", title: "Ceramic Clock", thumb: "https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=400&q=80" },
  { id: "sample-12", title: "Kitchen Utensils", thumb: "https://images.unsplash.com/photo-1584990347449-399b662d51b3?w=400&q=80" },
  { id: "sample-13", title: "Side Chair", thumb: "https://images.unsplash.com/photo-1580481077197-734ed170a798?w=400&q=80" },
  { id: "sample-14", title: "Toy", thumb: "https://images.unsplash.com/photo-1558877385-81a1c7e67d72?w=400&q=80" },
  { id: "sample-15", title: "Requisite", thumb: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&q=80" },
  { id: "sample-16", title: "Smart Watch", thumb: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80" },
];

export default function CategoryRail({
  ssrCategories,
}: {
  ssrCategories?: RemoteCategory[];
}) {
  const { data: categoryData } = useGetAllCategoryQuery(undefined, {
    skip: !!ssrCategories,
  });
  const rawCategories = ssrCategories ?? categoryData;

  const { data: productsData, isLoading: isProductsLoading } = useGetAllProductsQuery();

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
    if (!Array.isArray(productsData)) return [];
    return productsData.map(normalizeProduct);
  }, [productsData]);

  // ─── Filtered Products for Active Tab ──────────────────────────────────────
  const displayedProducts = useMemo(() => {
    if (activeTabId === "hot-trending") {
      if (normalizedProducts.length > 0) {
        return normalizedProducts.slice(0, 16);
      }
      return SAMPLE_FALLBACKS;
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

    if (matched.length > 0) {
      return matched.slice(0, 16);
    }

    // Fallback if no specific product matches that category
    return normalizedProducts.slice(0, 16).length > 0
      ? normalizedProducts.slice(0, 16)
      : SAMPLE_FALLBACKS;
  }, [activeTabId, categoryTabs, normalizedProducts]);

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
      {isProductsLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 sm:gap-4 lg:gap-5 animate-pulse">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="w-full aspect-square bg-gray-100 rounded-sm" />
              <div className="h-3.5 bg-gray-100 rounded w-3/4 mt-2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 sm:gap-4 lg:gap-5">
          {displayedProducts.map((p) => {
            const productHref = p.id.startsWith("sample-")
              ? `/product-listing?search=${encodeURIComponent(p.title)}`
              : `/product-details?id=${encodeURIComponent(p.id)}`;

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
