"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import { ChevronLeft, ChevronRight } from "lucide-react";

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
      className="relative w-full overflow-hidden bg-gray-50 select-none"
      style={{ aspectRatio: "16/6" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Banner slideshow"
    >
      {/* ── Slides ── */}
      {slides.map((slide, i) => {
        const isActive = i === current;
        let slideClass = "opacity-0 pointer-events-none";

        if (isActive && !isAnimating) {
          slideClass = "opacity-100 z-10";
        } else if (isActive && isAnimating) {
          slideClass = "opacity-0 z-10";
        }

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
              className="object-contain object-center"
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

      {/* ── Prev / Next Arrows ── */}
      {slides.length > 1 && (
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
      )}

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
      {slides.length > 1 && (
        <div className="absolute top-4 right-4 z-20 bg-black/40 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm">
          {current + 1} / {slides.length}
        </div>
      )}
    </div>
  );
}