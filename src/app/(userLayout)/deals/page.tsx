"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGetTodaysDealsQuery } from "@/redux/featured/product/productApi";
import { useGetAllCategoryQuery } from "@/redux/featured/category/categoryApi";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { addToCart, selectCartItems } from "@/redux/featured/cart/cartSlice";
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { IProduct } from "@/types/product";
import ProductCard from "@/components/product/ProductCard";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  FilterX,
  ShoppingCart,
  Star,
  Flame,
} from "lucide-react";

type DealCategory = string;

type DealItem = {
  id: string;
  title: string;
  category: DealCategory;
  image: string;
  price: number;
  oldPrice: number;
  createdAt: string;
  rating?: number;
  reviews?: number;
  sold?: number;
  badge?: "SALE" | "HOT" | "NEW";
};

const FALLBACK_DEALS: DealItem[] = [
  {
    id: "t1",
    title: "Creamy Milk Tea",
    category: "Beverages",
    image: "/new-arrival-3.png",
    price: 120,
    oldPrice: 150,
    createdAt: "2025-01-09T09:00:00Z",
    rating: 4.6,
    reviews: 120,
    sold: 930,
    badge: "SALE",
  },
  {
    id: "t2",
    title: "Cold Coffee Special",
    category: "Beverages",
    image: "/man-model.png",
    price: 180,
    oldPrice: 220,
    createdAt: "2025-01-08T12:00:00Z",
    rating: 4.5,
    reviews: 96,
    sold: 700,
  },
  {
    id: "t3",
    title: "Chocolate Waffle",
    category: "Desserts",
    image: "/new-arrival-1.png",
    price: 250,
    oldPrice: 300,
    createdAt: "2025-01-09T03:00:00Z",
    rating: 4.4,
    reviews: 80,
    sold: 450,
    badge: "NEW",
  },
  {
    id: "t4",
    title: "Street Chicken Roll",
    category: "Street Food",
    image: "/mens.png",
    price: 200,
    oldPrice: 250,
    createdAt: "2025-01-07T09:00:00Z",
    rating: 4.3,
    reviews: 61,
    sold: 380,
  },
  {
    id: "t5",
    title: "Mixed Fruit Lassi",
    category: "Beverages",
    image: "/new-arrival-4.png",
    price: 160,
    oldPrice: 200,
    createdAt: "2025-01-09T01:30:00Z",
    rating: 4.5,
    reviews: 140,
    sold: 1020,
    badge: "HOT",
  },
  {
    id: "t6",
    title: "Crispy Samosa",
    category: "Snacks",
    image: "/new-arrival-2.png",
    price: 80,
    oldPrice: 100,
    createdAt: "2025-01-06T10:00:00Z",
    rating: 4.6,
    reviews: 75,
    sold: 310,
  },
];

type Category = string;

function formatBDT(n: number) {
  return `৳${Math.round(n)}`;
}
function discountPct(price: number, oldPrice: number) {
  const pct = Math.round(((oldPrice - price) / oldPrice) * 100);
  return Math.max(1, Math.min(90, pct));
}

// Helper functions
const normalizeProduct = (p: IProduct, categoryName?: string): DealItem => {
  const price = Number(p.productInfo?.salePrice || p.productInfo?.price || 0);
  const oldPrice = Number(p.productInfo?.price || price * 1.3);
  
  return {
    id: p._id,
    title: p.description?.name || "Product",
    category: categoryName || "General",
    image: p.featuredImg || p.gallery?.[0] || "/mens.png",
    price,
    oldPrice,
    createdAt: new Date().toISOString(),
    rating: 4.5,
    reviews: Math.floor(Math.random() * 100) + 20,
    sold: Math.floor(Math.random() * 500) + 100,
  };
};

export default function DealsMorePage() {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(selectCartItems);
  const [activeCat, setActiveCat] = useState<Category>("All");
  const [sortBy, setSortBy] = useState<
    "newest" | "discount" | "price_asc" | "price_desc"
  >("newest");
  const [q, setQ] = useState("");
  const [minOff, setMinOff] = useState<0 | 10 | 20 | 30>(0);

  const [displayedItems, setDisplayedItems] = useState(10);
  
  const { data: todaysDeals, isLoading } = useGetTodaysDealsQuery();
  const { data: categories } = useGetAllCategoryQuery();

  const categoryMap = useMemo(() => {
    if (!Array.isArray(categories)) return new Map();
    const map = new Map();
    categories.forEach((cat) => {
      const id = cat._id || cat.id || cat.slug || 'unknown';
      map.set(id, cat.name || cat.label || "Category");
    });
    return map;
  }, [categories]);

  const allCategories = useMemo(() => {
    const cats = ["All"];
    if (Array.isArray(categories)) {
      cats.push(...categories.map((cat) => cat.name || cat.label || "Category"));
    }
    return cats;
  }, [categories]);

  const allDeals = useMemo(() => {
    if (Array.isArray(todaysDeals) && todaysDeals.length > 0) {
      return todaysDeals.map((p: IProduct) => {
        const firstCategory = p.brandAndCategories?.categories?.[0];
        const categoryName = firstCategory ? categoryMap.get(firstCategory.name) : undefined;
        return normalizeProduct(p, categoryName);
      });
    }
    return FALLBACK_DEALS;
  }, [todaysDeals, categoryMap]);

  const totalItems = allDeals.length;
  const hasNextPage = displayedItems < totalItems;

  const filtered: DealItem[] = useMemo(() => {
    let arr = allDeals.filter((p) =>
      activeCat === "All" ? true : p.category === activeCat
    );

    if (q.trim()) {
      const t = q.toLowerCase();
      arr = arr.filter((p) => p.title.toLowerCase().includes(t));
    }

    if (minOff > 0) {
      arr = arr.filter((p) => discountPct(p.price, p.oldPrice) >= minOff);
    }

    switch (sortBy) {
      case "price_asc":
        arr = arr.slice().sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        arr = arr.slice().sort((a, b) => b.price - a.price);
        break;
      case "discount":
        arr = arr
          .slice()
          .sort(
            (a, b) =>
              discountPct(b.price, b.oldPrice) -
              discountPct(a.price, a.oldPrice)
          );
        break;
      default: // newest
        arr = arr
          .slice()
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
    }

    return arr.slice(0, displayedItems);
  }, [allDeals, activeCat, sortBy, q, minOff, displayedItems]);

  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFF3E9] via-white to-[#FFD7C4]" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1F2937] flex items-center gap-2">
                <Flame className="w-7 h-7 text-[#795548]" />
                More Deals
              </h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">
                Today’s fresh deals—sorted your way.
              </p>
            </div>

            {/* Search */}
            <div className="w-full md:w-[380px]">
              <div className="flex items-center gap-2 rounded-xl border bg-white px-3 py-2 shadow-sm">
                <Search className="w-5 h-5 text-gray-400" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search deals…"
                  className="w-full bg-transparent outline-none text-sm"
                />
                {q && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQ("")}
                    className="text-gray-500"
                  >
                    <FilterX className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Category chips */}
          <div className="mt-4 flex flex-wrap gap-2">
            {allCategories.map((c) => (
              <button
                key={c}
                onClick={() => setActiveCat(c)}
                className={[
                  "h-9 rounded-full border px-4 text-sm transition",
                  activeCat === c
                    ? "bg-[#795548] text-white border-[#795548]"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50",
                ].join(" ")}
                aria-pressed={activeCat === c}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Sort & Min Discount */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-gray-600 text-sm">
              <SlidersHorizontal className="w-4 h-4" />
              <span>
                Showing <b>{Math.min(displayedItems, allDeals.length)}</b> of <b>{allDeals.length}</b> products
              </span>

              {/* Quick Min %OFF */}
              <div className="ml-3 flex items-center gap-1">
                {[0, 10, 20, 30].map((d) => (
                  <button
                    key={d}
                    onClick={() => setMinOff(d as 0 | 10 | 20 | 30)}
                    className={[
                      "h-7 rounded-full border px-3 text-xs transition",
                      minOff === d
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50",
                    ].join(" ")}
                    aria-pressed={minOff === d}
                  >
                    {d === 0 ? "Any" : `≥ ${d}% OFF`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Sort by:</span>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      (e.target as HTMLSelectElement).value as
                        | "newest"
                        | "discount"
                        | "price_asc"
                        | "price_desc"
                    )
                  }
                  className="appearance-none rounded-md border border-gray-200 bg-white pl-3 pr-8 py-2 text-sm"
                >
                  <option value="newest">Newest</option>
                  <option value="discount">Biggest Discount</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="rounded-xl border bg-white p-3 animate-pulse h-[320px]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-500">No deals found.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {filtered.map((p: DealItem) => {
              const transformedProduct = {
                _id: p.id,
                name: p.title,
                image: p.image,
                price: p.price,
                mrp: p.oldPrice,
                label: p.category,
              };
              return (
                <ProductCard key={p.id} product={transformedProduct} />
              );
            })}
          </div>
        )}
        
        {/* Load More Button */}
        {hasNextPage && (
          <div className="flex justify-center mt-8">
            <Button
              onClick={() => setDisplayedItems(prev => prev + 10)}
              className="px-8 py-2 bg-[#795548] hover:bg-[#6d4c41] text-white"
            >
              Load More Products
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}
