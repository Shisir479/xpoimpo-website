"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  FilterX,
  ShoppingCart,
  Percent,
} from "lucide-react";
import { useGetPaginatedProductsQuery } from "@/redux/featured/product/productApi";
import { useGetAllCategoryQuery } from "@/redux/featured/category/categoryApi";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { addToCart, selectCartItems } from "@/redux/featured/cart/cartSlice";
import toast from 'react-hot-toast';
import clsx from 'clsx';
import type { IProduct } from '@/types/product';
import ProductCard from "@/components/product/ProductCard";

type DiscountItem = {
  id: string;
  title: string;
  category: string;
  image: string;
  price: number; // discounted
  oldPrice: number; // original
};

function formatBDT(n: number) {
  return `৳${Math.round(n)}`;
}
function discountPct(price: number, oldPrice: number) {
  const pct = Math.round(((oldPrice - price) / oldPrice) * 100);
  return Math.max(1, Math.min(90, pct));
}

export default function DiscountsPage() {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(selectCartItems);
  const [activeCat, setActiveCat] = useState("All");
  const [sortBy, setSortBy] = useState<"default" | "discount" | "price_asc" | "price_desc">(
    "default"
  );
  const [q, setQ] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const {
    data: paginatedData,
    isLoading,
    isFetching,
  } = useGetPaginatedProductsQuery({
    page: currentPage,
    limit: 30,
    search: q
  });

  const discountedProducts = paginatedData?.data || [];
  const hasNextPage = paginatedData?.pagination?.hasNextPage || false;
  const totalItems = paginatedData?.pagination?.totalItems || 0;
  const { data: apiCategories } = useGetAllCategoryQuery();

  // Transform API data to DiscountItem format
  const discountItems: DiscountItem[] = useMemo(() => {
    if (!discountedProducts) return [];

    return discountedProducts.map((product: IProduct) => {
      const salePrice = Number(product.productInfo?.salePrice ?? 0);
      const regularPrice = Number(product.productInfo?.price ?? 0);
      const price = salePrice > 0 ? salePrice : regularPrice;
      const oldPrice = salePrice > 0 ? regularPrice : regularPrice;

      return {
        id: product._id,
        title: product.description?.name ?? "Product",
        category: product.brandAndCategories?.categories?.[0]?.name ?? "Uncategorized",
        image: product.featuredImg ?? "/placeholder.png",
        price,
        oldPrice
      };
    });
  }, [discountedProducts]);

  // Get all categories from API (not just ones with discounted products)
  const categories = useMemo(() => {
    if (!apiCategories || apiCategories.length === 0) {
      // Fallback to categories from discounted products if API fails
      const cats = new Set<string>();
      discountItems.forEach(item => cats.add(item.category));
      return ["All", ...Array.from(cats)];
    }

    // Use all categories from API + Uncategorized
    const apiCats = apiCategories.map(cat => cat.name || cat.label || "Category");
    const allCats = new Set([...apiCats, "Uncategorized"]);
    return ["All", ...Array.from(allCats)];
  }, [apiCategories, discountItems]);

  const filtered: DiscountItem[] = useMemo(() => {
    let arr = discountItems.filter((p) =>
      activeCat === "All" ? true : p.category === activeCat
    );

    if (q.trim()) {
      const t = q.toLowerCase();
      arr = arr.filter((p) => p.title.toLowerCase().includes(t));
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
      default: // default (api order)
        arr = arr.slice();
    }

    return arr;
  }, [discountItems, activeCat, sortBy, q]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-16 text-center">
          <p>Loading discounted products...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFF7ED] via-white to-[#FFEFE1]" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1F2937] flex items-center gap-2">
                <Percent className="w-7 h-7 text-[#795548]" />
                Our Products
              </h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">
                Best price cuts across all categories.
              </p>
            </div>

            {/* Search */}
            <div className="w-full md:w-[380px]">
              <div className="flex items-center gap-2 rounded-xl border bg-white px-3 py-2 shadow-sm">
                <Search className="w-5 h-5 text-gray-400" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search discounts…"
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
            {categories.map((c) => (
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

          {/* Sort */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-gray-600 text-sm">
              <SlidersHorizontal className="w-4 h-4" />
              <span>
                Showing <b>{filtered.length}</b> of <b>{totalItems}</b> products
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Sort by:</span>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as "default" | "discount" | "price_asc" | "price_desc"
                    )
                  }
                  className="appearance-none rounded-md border border-gray-200 bg-white pl-3 pr-8 py-2 text-sm"
                >
                  <option value="default">Default Sort</option>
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
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-500">
            No discounted items found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {filtered.map((p: DiscountItem) => {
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
              onClick={() => {
                if (hasNextPage && !isFetching) {
                  setCurrentPage(prev => prev + 1);
                }
              }}
              disabled={isFetching}
              className="px-8 py-2 bg-[#795548] hover:bg-[#6d4c41] text-white"
            >
              {isFetching ? "Loading..." : "Load More Products"}
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}
