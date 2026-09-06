"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useGetAllProductsLimitedQuery } from "@/redux/featured/product/productApi";
import type { IProduct } from "@/types/product";
import ProductCard from "@/components/product/ProductCard";

/* ---------- safe access helpers ---------- */
function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object";
}
function getProp(o: unknown, k: string): unknown {
  return isRecord(o) && k in o ? (o as Record<string, unknown>)[k] : undefined;
}
function getStr(o: unknown, k: string): string | undefined {
  const v = getProp(o, k);
  return typeof v === "string" ? v : undefined;
}
function getArray(o: unknown, k: string): unknown[] {
  const v = getProp(o, k);
  return Array.isArray(v) ? v : [];
}

/* ---------- product helpers ---------- */
function productId(p: IProduct): string {
  const id =
    getStr(p as unknown, "_id") ??
    getStr(p as unknown, "id") ??
    getStr(p as unknown, "slug") ??
    "";
  return String(id);
}

function productTitle(p: IProduct): string {
  return (
    getStr(p as unknown, "name") ??
    (isRecord(getProp(p as unknown, "description"))
      ? getStr(getProp(p as unknown, "description"), "name")
      : undefined) ??
    getStr(p as unknown, "title") ??
    getStr(p as unknown, "label") ??
    "Product"
  );
}

function isValidImageUrl(src: string): boolean {
  try {
    const u = new URL(src);
    const ok = u.protocol === "http:" || u.protocol === "https:";
    if (!ok) return false;
    const looksImg = /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(u.pathname);
    const known =
      /res\.cloudinary\.com$|images\.unsplash\.com$|picsum\.photos$/.test(
        u.hostname
      );
    return looksImg || known;
  } catch {
    return false;
  }
}

function productImage(p: IProduct): string | undefined {
  const feat = getProp(p as unknown, "featuredImg");
  const gal = getProp(p as unknown, "gallery");
  const image = getStr(p as unknown, "image");

  if (typeof feat === "string" && isValidImageUrl(feat)) return feat;
  if (Array.isArray(feat)) {
    const f = feat.find((x) => typeof x === "string" && isValidImageUrl(x));
    if (typeof f === "string") return f;
  }
  if (Array.isArray(gal)) {
    const g = gal.find((x) => typeof x === "string" && isValidImageUrl(x));
    if (typeof g === "string") return g;
  }
  if (image && isValidImageUrl(image)) return image;
  return undefined;
}

export default function FeaturedProductCards({
  ssrFeatured,
}: {
  ssrFeatured?: any[];
}) {
  const sliderRef = useRef<HTMLDivElement>(null);

  // Fetch featured products
  const { data: queryData } = useGetAllProductsLimitedQuery(
    { limit: 30, isFeatured: true },
    { skip: !!ssrFeatured }
  );
  const prodData = ssrFeatured ?? queryData;

  const allProducts = useMemo<IProduct[]>(
    () => (Array.isArray(prodData) ? prodData : []),
    [prodData]
  );

  const matched = useMemo(() => {
    const featured = allProducts.filter(
      (p) => !!getProp(p as unknown, "isFeatured")
    );
    return featured.length > 0 ? featured : allProducts;
  }, [allProducts]);

  const scrollPrev = () => {
    if (sliderRef.current) {
      const cardWidth = sliderRef.current.clientWidth * 0.75;
      sliderRef.current.scrollBy({ left: -cardWidth, behavior: "smooth" });
    }
  };

  const scrollNext = () => {
    if (sliderRef.current) {
      const cardWidth = sliderRef.current.clientWidth * 0.75;
      sliderRef.current.scrollBy({ left: cardWidth, behavior: "smooth" });
    }
  };

  if (matched.length === 0) {
    return null;
  }

  return (
    <section className="w-full bg-white">
      {/* Header Row: Left Title & Right 'View all' + Slider Controls */}
      <div className="flex items-center justify-between mb-4 px-1">
        {/* Left Side: Title */}
        <h2 className="font-bold text-xl sm:text-2xl text-[#1f2937] tracking-tight">
          Featured Products
        </h2>

        {/* Right Side: View All Link + Slider Arrows */}
        <div className="flex items-center gap-3">
          <Link
            href="/product-listing"
            className="text-sm font-semibold text-gray-500 hover:text-[#a855f7] transition-colors"
          >
            View all
          </Link>

          {/* Navigation Arrows */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={scrollPrev}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-gray-200 hover:border-gray-400 bg-white flex items-center justify-center text-gray-500 hover:text-gray-900 transition-colors shadow-xs"
              aria-label="Previous Products"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={scrollNext}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-gray-200 hover:border-gray-400 bg-white flex items-center justify-center text-gray-500 hover:text-gray-900 transition-colors shadow-xs"
              aria-label="Next Products"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Slider Track showing 5 cards on desktop */}
      <div
        ref={sliderRef}
        className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth no-scrollbar py-2 px-1"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {matched.map((p) => {
          const pid = productId(p);
          const transformedProduct = {
            _id: pid,
            name: productTitle(p),
            image: productImage(p),
            price:
              (isRecord(p.productInfo) && p.productInfo?.salePrice) ||
              (isRecord(p.productInfo) && p.productInfo?.price) ||
              0,
            mrp: (isRecord(p.productInfo) && p.productInfo?.price) || 0,
          };

          return (
            <div
              key={pid}
              className="flex-shrink-0 w-[calc(50%-6px)] sm:w-[calc(33.333%-11px)] md:w-[calc(25%-12px)] lg:w-[calc(20%-13px)]"
            >
              <ProductCard product={transformedProduct} />
            </div>
          );
        })}
      </div>
    </section>
  );
}