"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import { ChevronLeft, ChevronRight, ArrowRight, ShieldCheck, Globe, PackageCheck } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
type Slide = {
  _id: string;
  imageUrl: string;
  alt: string;
  href?: string;
};

// ─── Component ───────────────────────────────────────────────────────────────
/* eslint-disable @typescript-eslint/no-explicit-any */
export default function BannerSlider({ ssrSettings }: { ssrSettings?: any }) {
  const router = useRouter();
  const [rfqTitle, setRfqTitle] = useState("");
  const [rfqQty, setRfqQty] = useState("100");
  const [rfqUnit, setRfqUnit] = useState("Pieces");
  const [rfqPrice, setRfqPrice] = useState("");
  const { data: querySettings, isLoading } = useGetSettingsQuery(undefined, {
    skip: !!ssrSettings,
  });
  const settings = ssrSettings ?? querySettings;

  // Normalize slides from backend sliderImages
  const slides: Slide[] = useMemo(() => {
    if (settings?.sliderImages?.length) {
      return settings.sliderImages.map((imageUrl: string, index: number) => ({
        _id: `slide-${index}`,
        imageUrl,
        alt: `Banner ${index + 1}`,
        href: "/product-listing",
      }));
    }
    return [
      {
        _id: "slide-default-1",
        imageUrl: "/b1.png",
        alt: "Special Offer Banner",
        href: "/product-listing",
      },
      {
        _id: "slide-default-2",
        imageUrl: "/b2.png",
        alt: "New Arrivals Banner",
        href: "/product-listing",
      },
    ];
  }, [settings]);

  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [paused, setPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goToSlide = useCallback(
    (newIdx: number, dir: "next" | "prev" = "next") => {
      if (isAnimating || slides.length <= 1) return;
      setIsAnimating(true);
      setDirection(dir);
      setTimeout(() => {
        setCurrent(newIdx);
        setIsAnimating(false);
      }, 500);
    },
    [isAnimating, slides.length]
  );

  const next = useCallback(() => {
    goToSlide((current + 1) % slides.length, "next");
  }, [current, slides.length, goToSlide]);

  const prev = useCallback(() => {
    goToSlide((current - 1 + slides.length) % slides.length, "prev");
  }, [current, slides.length, goToSlide]);

  // Auto-rotate
  useEffect(() => {
    if (paused || slides.length <= 1) return;
    intervalRef.current = setInterval(next, 4000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [paused, slides.length, next]);

  // Touch/swipe support
  const handleTouchStart = (e: React.TouchEvent) =>
    setTouchStart(e.touches[0].clientX);

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? next() : prev();
    }
    setTouchStart(null);
  };

  // ── Skeleton ──────────────────────────────────────────────────────────────
  if (isLoading || slides.length === 0) {
    return (
      <div className="w-full aspect-[16/6] sm:aspect-[16/5] bg-gray-200 animate-pulse relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-2 w-8 rounded-full bg-gray-300" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full overflow-hidden bg-gray-900 select-none min-h-[380px] lg:min-h-[540px]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Banner slideshow"
    >
      {/* ── Slides ── */}
      {slides.map((slide, i) => {
        const isActive = i === current;
        const slideClass = isActive
          ? "opacity-100 z-10"
          : "opacity-0 pointer-events-none z-0";

        const imgEl = (
          <div
            key={slide._id}
            className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${slideClass}`}
          >
            <Image
              src={slide.imageUrl}
              alt={slide.alt}
              fill
              priority={i === 0}
              className="object-center object-cover "
              sizes="100vw"
              unoptimized={slide.imageUrl.startsWith("http")}
            />
          </div>
        );

        return slide.href ? (
          <Link key={slide._id} href={slide.href} aria-label={slide.alt} className="block absolute inset-0 z-10">
            {imgEl}
          </Link>
        ) : (
          imgEl
        );
      })}

      {/* ── Dark Gradient Overlay + B2B Hero & Quick RFQ Card ── */}
      <div className="absolute inset-0 z-[15] bg-gradient-to-l from-black/80 via-black/65 to-black/45 pointer-events-none" />
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center w-full">
          {/* Left: Quick RFQ Form Card */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const params = new URLSearchParams();
              if (rfqTitle) params.set("title", rfqTitle);
              if (rfqQty) params.set("qty", rfqQty);
              if (rfqUnit) params.set("unit", rfqUnit);
              if (rfqPrice) params.set("price", rfqPrice);
              router.push(`/post-rfq?${params.toString()}`);
            }}
            className="order-2 lg:order-1 lg:col-span-5 bg-white rounded-xl p-5 sm:p-8 shadow-2xl space-y-4 sm:space-y-5 text-left"
          >
            <div>
              <h2 className="text-lg sm:text-xl font-black text-gray-900">
                Post a Sourcing Request
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Get quotes from verified suppliers directly.
              </p>
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-700 block mb-1">
                Product / Requirement Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 100% Cotton T-Shirts 180GSM..."
                value={rfqTitle}
                onChange={(e) => setRfqTitle(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 outline-none focus:border-[#eb1c24]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] font-bold text-gray-700 block mb-1">
                  Quantity *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={rfqQty}
                  onChange={(e) => setRfqQty(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-2.5 py-2.5 text-xs text-gray-900 outline-none focus:border-[#eb1c24]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-gray-700 block mb-1">
                  Unit
                </label>
                <select
                  value={rfqUnit}
                  onChange={(e) => setRfqUnit(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-2 py-2.5 text-xs text-gray-900 outline-none focus:border-[#eb1c24]"
                >
                  <option value="Pieces">Pieces</option>
                  <option value="Kg">Kg</option>
                  <option value="Boxes">Boxes</option>
                  <option value="Dozen">Dozen</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-gray-700 block mb-1">
                  Target ($)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="Optional"
                  value={rfqPrice}
                  onChange={(e) => setRfqPrice(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-2.5 py-2.5 text-xs text-gray-900 outline-none focus:border-[#eb1c24]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm"
            >
              <span>Get Quotes Now</span>
              <ArrowRight size={14} />
            </button>

            <div className="flex items-center justify-between text-[10px] font-semibold text-gray-500 pt-1">
              <span>✓ Verified Suppliers</span>
              <span>✓ Direct Quotes</span>
              <span>✓ Free Service</span>
            </div>
          </form>

          {/* Right: B2B Hero Headline & Stats */}
          <div className="order-1 lg:order-2 lg:col-span-7 text-white space-y-3 sm:space-y-4 lg:pl-8 min-w-0">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-red-400">
              Global B2B Wholesale Marketplace
            </p>
            <h1 className="text-2xl sm:text-4xl xl:text-5xl font-black leading-tight tracking-tight">
              Direct Sourcing from Verified Factories &amp; Suppliers
            </h1>
            <p className="text-xs sm:text-sm text-gray-200 max-w-xl leading-relaxed">
              Connect directly with manufacturers, exporters, and wholesale traders. Post your buying requirements and receive competitive quotations.
            </p>
            <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-10 pt-4 border-t border-white/15">
              <div className="flex items-start sm:items-center gap-1.5 sm:gap-2.5 min-w-0">
                <ShieldCheck className="w-4 h-4 sm:w-6 sm:h-6 text-[#eb1c24] shrink-0 mt-0.5 sm:mt-0" />
                <div className="min-w-0">
                  <div className="text-sm sm:text-lg font-black leading-tight">Verified</div>
                  <div className="text-[10px] sm:text-[11px] text-gray-300 leading-tight">Factories &amp; Shops</div>
                </div>
              </div>
              <div className="flex items-start sm:items-center gap-1.5 sm:gap-2.5 min-w-0">
                <Globe className="w-4 h-4 sm:w-6 sm:h-6 text-[#eb1c24] shrink-0 mt-0.5 sm:mt-0" />
                <div className="min-w-0">
                  <div className="text-sm sm:text-lg font-black leading-tight">Global</div>
                  <div className="text-[10px] sm:text-[11px] text-gray-300 leading-tight">B2B Trade Network</div>
                </div>
              </div>
              <div className="flex items-start sm:items-center gap-1.5 sm:gap-2.5 min-w-0">
                <PackageCheck className="w-4 h-4 sm:w-6 sm:h-6 text-[#eb1c24] shrink-0 mt-0.5 sm:mt-0" />
                <div className="min-w-0">
                  <div className="text-sm sm:text-lg font-black leading-tight">Bulk</div>
                  <div className="text-[10px] sm:text-[11px] text-gray-300 leading-tight">Direct Quotations</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Prev / Next Arrows ── */}
      {/* {slides.length > 1 && (
        <>
          <button
            onClick={(e) => { e.preventDefault(); prev(); }}
            aria-label="Previous slide"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/80 hover:bg-white shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110 group"
          >
            <ChevronLeft className="w-5 h-5 text-gray-800 group-hover:text-[#892E99]" />
          </button>
          <button
            onClick={(e) => { e.preventDefault(); next(); }}
            aria-label="Next slide"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/80 hover:bg-white shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110 group"
          >
            <ChevronRight className="w-5 h-5 text-gray-800 group-hover:text-[#892E99]" />
          </button>
        </>
      )} */}

      {/* ── Dot Indicators ── */}
      {/* {slides.length > 1 && (
        <div className="absolute bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
          {slides.map((slide, i) => (
            <button
              key={slide._id}
              onClick={() => goToSlide(i, i > current ? "next" : "prev")}
              aria-label={`Go to slide ${i + 1}`}
              className={`rounded-full transition-all duration-300 ${
                i === current
                  ? "w-8 h-2.5 bg-white shadow-md"
                  : "w-2.5 h-2.5 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      )} */}

      {/* ── Slide Counter (top right) ── */}
      {/* {slides.length > 1 && (
        <div className="absolute top-4 right-4 z-20 bg-black/40 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm">
          {current + 1} / {slides.length}
        </div>
      )} */}
    </div>
  );
}