"use client";

import { memo, useMemo } from "react";
import type { IProduct } from "@/types/product";
import ProductCard from "@/components/product/ProductCard";

/** ---------- helpers (type-safe) ---------- */
const toNum = (v: unknown): number => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
};

const pickTitle = (p: IProduct) =>
  p?.description?.name || p?.name || (p as any)?.title || (p as any)?.label || "Product";

const pickImage = (p: IProduct): string => {
  if (!p) return "/placeholder.png";
  const feat = p.featuredImg;
  if (typeof feat === "string" && feat.trim() !== "") return feat;
  if (Array.isArray(feat) && feat.length > 0) return feat[0];
  if (p.gallery && p.gallery.length > 0) return p.gallery[0];
  if ((p as any).image) return (p as any).image;
  return "/placeholder.png";
};

const createdAtTs = (p: IProduct): number => {
  const pi = (p as unknown as { productInfo?: { createdAt?: string } }).productInfo;
  const d = pi?.createdAt ?? p.createdAt ?? "";
  const ms = d ? new Date(d).getTime() : 0;
  return Number.isFinite(ms) ? ms : 0;
};

/** ---------- UI shape ---------- */
type UIItem = {
  id: string;
  title: string;
  image: string;
  price: number;
  mrp: number;
};

/** ---------- Skeleton ---------- */
function SkeletonCard() {
  return (
    <div className="rounded-lg border border-gray-100 bg-white p-3 h-[300px] animate-pulse">
      <div className="aspect-square bg-gray-100 rounded-md" />
      <div className="mt-3 h-4 bg-gray-100 rounded w-3/4 mx-auto" />
      <div className="mt-2 h-4 w-1/2 bg-gray-100 rounded mx-auto" />
    </div>
  );
}

/** ---------- map: real reviewed ---------- */
function mapRealReviewed(list: IProduct[], limit: number): UIItem[] {
  const withRating = list
    .map((p) => {
      const price =
        toNum(p?.productInfo?.salePrice) ||
        toNum(p?.productInfo?.price) ||
        toNum(p?.price) ||
        0;
      const mrp = toNum(p?.productInfo?.price) || toNum((p as any)?.mrp) || price;
      return {
        id: p._id || (p as any).id || "",
        title: pickTitle(p),
        image: pickImage(p),
        price,
        mrp,
        rating: typeof p.rating === "number" ? Math.max(0, Math.min(5, p.rating)) : 0,
      };
    })
    .filter((x) => x.rating > 0);

  return withRating
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit)
    .map(({ id, title, image, price, mrp }) => ({
      id,
      title,
      image,
      price,
      mrp,
    }));
}

/** ---------- map: fallback from existing data ---------- */
function mapFallbackFromData(list: IProduct[], limit: number): UIItem[] {
  const sorted = list.slice().sort((a, b) => createdAtTs(b) - createdAtTs(a));

  return sorted.slice(0, limit).map((p, i) => {
    const price =
      toNum(p?.productInfo?.salePrice) ||
      toNum(p?.productInfo?.price) ||
      toNum(p?.price) ||
      1200 + i * 60;
    const mrp = toNum(p?.productInfo?.price) || toNum((p as any)?.mrp) || price;
    return {
      id: p._id || (p as any).id || `tr-${i}`,
      title: pickTitle(p),
      image: pickImage(p),
      price,
      mrp,
    };
  });
}

/** ---------- static fallback ---------- */
const STATIC_FALLBACK: UIItem[] = [
  { id: "r1", title: "Portable Chair", image: "/placeholder.png", price: 1500, mrp: 1800 },
  { id: "r2", title: "Summer T-Shirt", image: "/placeholder.png", price: 900, mrp: 1100 },
  { id: "r3", title: "Casual Pants", image: "/placeholder.png", price: 1450, mrp: 1700 },
  { id: "r4", title: "Analog Watch", image: "/placeholder.png", price: 2200, mrp: 2500 },
  { id: "r5", title: "Smart Watch", image: "/placeholder.png", price: 2800, mrp: 3200 },
  { id: "r6", title: "Sneakers", image: "/placeholder.png", price: 3200, mrp: 3800 },
];

/** ---------- Component ---------- */
type Props = {
  data?: IProduct[];
  loading?: boolean;
  error?: boolean;
  title?: string;
  limit?: number;
};

function TopReviewedImpl({
  data = [],
  loading = false,
  error = false,
  limit = 6,
}: Props) {
  const items = useMemo<UIItem[]>(() => {
    // 1) real reviewed (rating > 0)
    const real = Array.isArray(data) ? mapRealReviewed(data, limit) : [];
    if (real.length > 0) return real;

    // 2) fallback from given data
    if (Array.isArray(data) && data.length > 0) {
      return mapFallbackFromData(data, limit);
    }

    // 3) static fallback
    return STATIC_FALLBACK.slice(0, limit);
  }, [data, limit]);

  return (
    <section className="w-full mb-4">
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {Array.from({ length: limit }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Failed to load products</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {items.map((p) => {
            const transformedProduct = {
              _id: p.id,
              name: p.title,
              image: p.image,
              price: p.price,
              mrp: p.mrp,
            };
            return (
              <ProductCard key={p.id} product={transformedProduct} />
            );
          })}
        </div>
      )}
    </section>
  );
}

const TopReviewed = memo(TopReviewedImpl);
export default TopReviewed;
