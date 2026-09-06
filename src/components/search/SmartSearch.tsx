// src/components/search/SmartSearch.tsx
"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import { useGetAllCategoryQuery, type RemoteCategory } from "@/redux/featured/category/categoryApi";
import type { IProduct } from "@/types/product";

/** --- UI Suggestion টাইপ (সবসময় স্টেবল) --- */
type Suggestion = {
  id: string;
  title: string;
  slug?: string;
  thumb: string;
  price: number | null;
  brand?: string;
};

/** --- সেফ নাম্বার কনভার্টার --- */
const toNum = (v: unknown): number | null => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

/** --- IProduct ➜ Suggestion (টাইপ-সেইফ নর্মালাইজার) --- */
function toSuggestion(p: IProduct): Suggestion {
  const title = p?.description?.name || p?.name || "Untitled";
  const thumb =
    p?.featuredImg ||
    (Array.isArray(p?.gallery) && p.gallery[0]) ||
    "/placeholder.png";

  const price =
    toNum(p?.productInfo?.salePrice) ??
    toNum(p?.productInfo?.price) ??
    toNum((p as { price?: unknown })?.price) ??
    null;

  const brand =
    typeof p?.brandAndCategories?.brand === "string"
      ? p.brandAndCategories.brand
      : (p?.brandAndCategories?.brand as { name?: string })?.name;

  return {
    id: String(p?._id),
    title,
    slug: p?.description?.slug,
    thumb: thumb || "/placeholder.png",
    price,
    brand: brand || undefined,
  };
}

/** --- ম্যাচিং/স্কোরিং (উন্নত) --- */
function score(item: Suggestion, q: string): number {
  const query = q.trim().toLowerCase();
  if (!query) return 0;

  let s = 0;
  let matched = false;

  const title = item.title.toLowerCase();
  const brand = item.brand ? item.brand.toLowerCase() : "";

  // ১. ডিরেক্ট ফুল ম্যাচ (High priority)
  if (title.includes(query)) {
    s += 10;
    if (title.startsWith(query)) s += 5;
    matched = true;
  }
  if (brand.includes(query)) {
    s += 8;
    matched = true;
  }

  // ২. ওয়ার্ড বাই ওয়ার্ড ম্যাচ (Partial match)
  const queryWords = query.split(/\s+/).filter(w => w.length > 0);
  let wordsMatched = 0;

  for (const word of queryWords) {
    let wordMatched = false;
    if (title.includes(word)) {
      s += 2;
      wordMatched = true;
    }
    if (brand.includes(word)) {
      s += 1;
      wordMatched = true;
    }
    if (wordMatched) wordsMatched++;
  }

  if (wordsMatched > 0) {
    matched = true;
    if (wordsMatched === queryWords.length && queryWords.length > 1) {
      s += 5;
    }
  }

  if (!matched) return 0;

  if (typeof item.price === "number" && item.price > 0) {
    s += 0.25;
  }

  return s;
}

/** --- টাকা ফরম্যাট (BDT) --- */
const formatBDT = (n: number) => `৳${Math.round(n)}`;

export default function SmartSearch({
  placeholder = "Enter your keyword...",
  maxResults = 8,
  className = "",
  variant = "header",
  onSearch,
}: {
  placeholder?: string;
  maxResults?: number;
  className?: string;
  variant?: "header" | "rounded" | "default";
  onSearch?: (query: string) => void;
}) {
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const debounced = useDebounce(query, 280);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: products, isLoading, isError } = useGetAllProductsQuery();
  const { data: categoriesData } = useGetAllCategoryQuery();

  const suggestions = useMemo(() => {
    const src = Array.isArray(products) ? products : [];
    const all = src.map(toSuggestion);

    const q = debounced.trim().toLowerCase();
    if (q.length < 2) return [];

    return all
      .map((it) => ({ it, s: score(it, q) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, maxResults)
      .map((x) => x.it);
  }, [products, debounced, maxResults]);

  const handleSearch = (searchQuery: string = query) => {
    const q = searchQuery.trim();
    if (!q) return;

    if (onSearch) {
      onSearch(q);
    } else {
      let url = `/product-listing?search=${encodeURIComponent(q)}`;
      if (selectedCat && selectedCat !== "all") {
        url += `&category=${encodeURIComponent(selectedCat)}`;
      }
      router.push(url);
    }
    setOpen(false);
  };

  useEffect(() => {
    setOpen(debounced.trim().length >= 2);
    setActiveIndex(-1);
  }, [debounced]);

  const gotoProduct = (p: Suggestion) => {
    router.push(`/product-details?id=${encodeURIComponent(p.id)}`);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) =>
        Math.min((i < 0 ? -1 : i) + 1, suggestions.length - 1)
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        e.preventDefault();
        gotoProduct(suggestions[activeIndex]);
      } else {
        handleSearch();
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className={`relative w-full ${className}`}>
      {variant === "header" ? (
        /* ── Header Red Bar Search Design (100% match) ── */
        <div className="relative flex items-center bg-white rounded-xs sm:rounded-sm h-9 sm:h-10 overflow-hidden shadow-sm border border-transparent focus-within:ring-2 focus-within:ring-red-300 transition-all w-full">
          <div className="pl-2 sm:pl-3.5 pr-1 flex items-center pointer-events-none shrink-0">
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#ea2b2b]" />
          </div>

          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            aria-label="Search products"
            dir="auto"
            className="flex-1 min-w-0 h-full px-1.5 sm:px-2.5 text-xs sm:text-sm text-gray-800 placeholder-gray-400 outline-none bg-transparent"
          />

          {query && (
            <button
              type="button"
              className="text-gray-400 hover:text-gray-600 p-1 mr-1 shrink-0"
              onClick={() => {
                setQuery("");
                setOpen(false);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}

          <button
            type="button"
            className="h-full px-3 sm:px-7 bg-[#eb1c24] hover:bg-[#d0171f] text-white text-xs sm:text-sm font-semibold tracking-wide transition-colors flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Search"
            onClick={() => handleSearch()}
          >
            <span className="hidden sm:inline">Search</span>
            <Search className="w-4 h-4 sm:hidden stroke-[2.5px]" />
          </button>
        </div>
      ) : (
        /* ── Rounded / Default Variant ── */
        <div className="relative flex items-center bg-white rounded-full h-11 border border-gray-200 overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-[#ea2b2b]/40 transition-all">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            aria-label="Search products"
            dir="auto"
            className="flex-1 h-full pl-5 pr-3 text-sm text-gray-800 placeholder-gray-400 outline-none bg-transparent"
          />

          {query && (
            <button
              type="button"
              className="text-gray-400 hover:text-gray-600 p-1 mr-1"
              onClick={() => {
                setQuery("");
                setOpen(false);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}

          <div className="hidden sm:flex items-center h-full border-l border-gray-200 px-3 bg-gray-50/50">
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="bg-transparent text-xs font-semibold text-gray-600 outline-none cursor-pointer pr-1"
            >
              <option value="all">All Categories</option>
              {Array.isArray(categoriesData) &&
                categoriesData.map((cat: RemoteCategory) => (
                  <option key={cat._id || cat.id || cat.slug} value={cat.slug || cat._id || cat.id}>
                    {cat.name || cat.label}
                  </option>
                ))}
            </select>
          </div>

          <button
            type="button"
            className="h-full px-5 text-white bg-[#eb1c24] hover:bg-[#d0171f] transition-colors flex items-center justify-center"
            aria-label="Search"
            onClick={() => handleSearch()}
          >
            <Search size={18} className="stroke-[2.5px]" />
          </button>
        </div>
      )}

      {/* Suggestions Panel - Responsive */}
      {open && (
        <div
          ref={listRef}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute z-50 mt-2 w-full rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden max-h-80 overflow-y-auto"
        >
          {/* Loading state */}
          {isLoading && (
            <div className="p-3 space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded animate-pulse" />
                  <div className="flex-1">
                    <div className="h-3 bg-gray-100 rounded w-3/4 animate-pulse mb-2" />
                    <div className="h-2 bg-gray-100 rounded w-1/2 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {!isLoading && isError && (
            <div className="p-3 text-sm text-gray-600 text-center">
              Could not load products. Try again.
            </div>
          )}

          {/* Results */}
          {!isLoading && !isError && suggestions.length > 0 && (
            <ul className="py-1">
              {suggestions.map((s, idx) => (
                <li
                  key={s.id}
                  role="option"
                  aria-selected={idx === activeIndex}
                  className={`flex items-center gap-3 px-4 py-3 cursor-pointer border-b border-gray-100 last:border-b-0 ${
                    idx === activeIndex ? "bg-gray-50" : ""
                  } hover:bg-gray-50 transition-colors`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => gotoProduct(s)}
                >
                  {/* Product Image */}
                  <div className="relative w-11 h-11 shrink-0 rounded-lg overflow-hidden border border-gray-100 bg-gray-50">
                    <Image
                      src={s.thumb}
                      alt={s.title}
                      fill
                      className="object-cover"
                      sizes="44px"
                      unoptimized={s.thumb.startsWith("http")}
                    />
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-sm font-semibold text-gray-900">
                      {s.title}
                    </div>
                    {s.brand && (
                      <div className="truncate text-xs text-gray-500 mt-0.5">
                        {s.brand}
                      </div>
                    )}
                  </div>

                  {/* Price */}
                  {typeof s.price === "number" && (
                    <div className="text-sm font-bold text-[#1b263b] shrink-0 ml-2">
                      {formatBDT(s.price)}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          {/* Empty state */}
          {!isLoading &&
            !isError &&
            suggestions.length === 0 &&
            debounced.trim().length >= 2 && (
              <div className="p-4 text-center text-sm text-gray-600">
                No results for{" "}
                <span className="font-medium">&quot;{debounced}&quot;</span>
                <div className="text-xs text-gray-500 mt-1">
                  Try different keywords
                </div>
              </div>
            )}

          {/* Helper for very short input */}
          {!isLoading && debounced.trim().length < 2 && (
            <div className="p-3 text-sm text-gray-500 text-center">
              Type at least 2 characters...
            </div>
          )}
        </div>
      )}
    </div>
  );
}
