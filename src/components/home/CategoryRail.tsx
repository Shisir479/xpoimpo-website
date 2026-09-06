"use client";

import { useMemo, useRef, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  useGetAllCategoryQuery,
  type RemoteCategory,
} from "@/redux/featured/category/categoryApi";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, ChevronLeft } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
type UICategory = { id: string; slug?: string; label: string; image?: string };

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

const GRADIENTS = [
  "from-violet-500 to-purple-700",
  "from-pink-500 to-rose-700",
  "from-blue-500 to-indigo-700",
  "from-emerald-500 to-teal-700",
  "from-amber-500 to-orange-700",
  "from-cyan-500 to-blue-700",
  "from-fuchsia-500 to-pink-700",
  "from-lime-500 to-green-700",
];

// ─── Component ───────────────────────────────────────────────────────────────
export default function CategoryRail({
  ssrCategories,
}: {
  ssrCategories?: RemoteCategory[];
}) {
  const { data: queryData } = useGetAllCategoryQuery(undefined, {
    skip: !!ssrCategories,
  });
  const data = ssrCategories ?? queryData;
  const router = useRouter();
  const railRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0); // pixel offset
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [cardWidth, setCardWidth] = useState(0);
  const autoRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── Normalize categories ─────────────────────────────────────────────────
  const cats = useMemo<UICategory[]>(() => {
    const raw: RemoteCategory[] = Array.isArray(data) ? data : [];
    return raw.map((c) => {
      const id = String((c._id ?? c.id ?? c.slug ?? "") || "");
      const slug = typeof c.slug === "string" ? c.slug : undefined;
      const label = String(getStr(c, "name") ?? getStr(c, "label") ?? "Category");
      const icon = getProp(c, "icon");
      const iconUrl = isRecord(icon) ? getStr(icon, "url") : undefined;
      const image = getStr(c, "image") ?? iconUrl ?? undefined;
      return { id, slug, label, image };
    });
  }, [data]);

  // Triple clone for seamless infinite loop
  const items = useMemo(() => {
    if (cats.length === 0) return [];
    return [...cats, ...cats, ...cats];
  }, [cats]);

  // Measure card width on mount and resize
  const measureCard = useCallback(() => {
    if (!railRef.current || cats.length === 0) return;
    const containerWidth = railRef.current.parentElement?.clientWidth ?? 0;
    let perView = 4;
    if (window.innerWidth < 480) perView = 1;
    else if (window.innerWidth < 640) perView = 2;
    else if (window.innerWidth < 1024) perView = 3;
    const gap = 12; // px gap between cards
    const cw = (containerWidth - gap * (perView - 1)) / perView;
    setCardWidth(cw);
    // Start at middle clone
    setOffset(-(cats.length * (cw + gap)));
  }, [cats.length]);

  useEffect(() => {
    // Small delay to let DOM paint first
    const t = setTimeout(measureCard, 100);
    window.addEventListener("resize", measureCard);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", measureCard);
    };
  }, [measureCard]);

  const GAP = 12; // px

  const totalItems = items.length;
  const cloneLength = cats.length; // number of items in one copy

  const slideNext = useCallback(() => {
    if (cats.length === 0 || cardWidth === 0) return;
    setOffset((prev) => {
      const next = prev - (cardWidth + GAP);
      // If we've gone past 2nd copy, silently jump back to 1st copy equivalent
      const boundary = -(cloneLength * 2 * (cardWidth + GAP));
      if (next <= boundary) {
        return -(cloneLength * (cardWidth + GAP));
      }
      return next;
    });
  }, [cats.length, cardWidth, cloneLength]);

  const slidePrev = useCallback(() => {
    if (cats.length === 0 || cardWidth === 0) return;
    setOffset((prev) => {
      const next = prev + (cardWidth + GAP);
      // If we've gone before 1st copy, silently jump to 2nd copy equivalent
      const boundary = 0;
      if (next >= boundary) {
        return -(cloneLength * (cardWidth + GAP));
      }
      return next;
    });
  }, [cats.length, cardWidth, cloneLength]);

  // Auto-slide
  useEffect(() => {
    if (isPaused || cats.length === 0 || cardWidth === 0) return;
    autoRef.current = setInterval(slideNext, 3000);
    return () => {
      if (autoRef.current) clearInterval(autoRef.current);
    };
  }, [isPaused, cats.length, cardWidth, slideNext]);

  // Touch swipe
  const onTouchStart = (e: React.TouchEvent) =>
    setTouchStart(e.touches[0].clientX);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? slideNext() : slidePrev();
    setTouchStart(null);
  };

  if (cats.length === 0) {
    return (
      <section className="w-full py-8">
        <div className="flex items-center justify-between mb-5">
          <div className="h-7 w-44 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="flex gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex-1 aspect-[3/4] bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      className="w-full py-6 sm:py-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-bold text-xl sm:text-2xl text-gray-900 tracking-tight">
          Featured Categories
        </h2>
        <Link
          href="/product-listing"
          className="text-sm font-semibold text-[#892E99] hover:underline flex items-center gap-0.5 group"
        >
          View All
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* ── Slider wrapper ── */}
      <div className="relative">
        {/* Prev */}
        <button
          onClick={slidePrev}
          aria-label="Previous"
          className="absolute -left-4 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white shadow-xl border border-gray-200 flex items-center justify-center hover:bg-[#892E99] hover:border-[#892E99] transition-all duration-200 group"
        >
          <ChevronLeft className="w-4 h-4 text-gray-700 group-hover:text-white" />
        </button>

        {/* Viewport (overflow hidden) */}
        <div
          className="overflow-hidden"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* Track */}
          <div
            ref={railRef}
            className="flex"
            style={{
              transform: `translateX(${offset}px)`,
              transition: "transform 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
              gap: `${GAP}px`,
              width: "max-content",
            }}
          >
            {items.map((cat, i) => {
              const gradient = GRADIENTS[i % GRADIENTS.length];
              return (
                <div
                  key={`${cat.id}-${i}`}
                  style={{ width: cardWidth > 0 ? `${cardWidth}px` : undefined }}
                  className={`flex-shrink-0 ${cardWidth === 0 ? "w-64" : ""}`}
                >
                  <button
                    onClick={() =>
                      router.push(`/product-listing?category=${cat.slug ?? cat.id}`)
                    }
                    className="w-full group relative rounded-xl overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#892E99] focus:ring-offset-2 block"
                    aria-label={cat.label}
                  >
                    {/* Portrait image card */}
                    <div className="relative w-full aspect-[3/4] sm:aspect-[4/5]">
                      {cat.image ? (
                        <Image
                          src={cat.image}
                          alt={cat.label}
                          fill
                          sizes="33vw"
                          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          unoptimized={cat.image.startsWith("http")}
                        />
                      ) : (
                        <div className={`absolute inset-0 bg-gradient-to-br ${gradient}`} />
                      )}

                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                      {/* Bottom label */}
                      <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                        <div className="flex items-center gap-1 mb-1">
                          <span className="font-bold text-white text-sm sm:text-base leading-tight line-clamp-1">
                            {cat.label}
                          </span>
                          <ChevronRight className="w-4 h-4 text-white/90 flex-shrink-0 group-hover:translate-x-1 transition-transform duration-200" />
                        </div>
                        <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                          <span className="text-[10px] sm:text-xs text-white/70">
                            New Arrivals
                          </span>
                          <span className="text-white/30 text-[10px]">·</span>
                          <span className="text-[10px] sm:text-xs text-white/70">
                            Best Sellers
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Next */}
        <button
          onClick={slideNext}
          aria-label="Next"
          className="absolute -right-4 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white shadow-xl border border-gray-200 flex items-center justify-center hover:bg-[#892E99] hover:border-[#892E99] transition-all duration-200 group"
        >
          <ChevronRight className="w-4 h-4 text-gray-700 group-hover:text-white" />
        </button>
      </div>

      {/* ── Dots (show only up to 8 for cleanliness) ── */}
      {cats.length > 1 && (
        <div className="flex justify-center items-center gap-1.5 mt-4">
          {cats.slice(0, Math.min(cats.length, 8)).map((_, i) => {
            // derive active index from offset
            const step = cardWidth + GAP;
            const rawIdx = step > 0 ? Math.round(Math.abs(offset) / step) % cats.length : 0;
            const isActive = i === rawIdx;
            return (
              <button
                key={i}
                onClick={() => {
                  if (cardWidth > 0) {
                    setOffset(-(cats.length * step + i * step));
                  }
                }}
                aria-label={`Category ${i + 1}`}
                className={`rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-6 h-2 bg-[#892E99]"
                    : "w-2 h-2 bg-gray-300 hover:bg-gray-400"
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
