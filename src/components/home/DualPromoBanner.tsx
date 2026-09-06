"use client";

import Link from "next/link";
import Image from "next/image";

export default function DualPromoBanner() {
  return (
    <section className="w-full my-6 sm:my-8 select-none">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* ═══════════════════════════════════════════════════════════════
            LEFT BANNER: Meet Alpinerx Blue New Version (4K Ultra HD)
        ═══════════════════════════════════════════════════════════════ */}
        <div className="relative overflow-hidden  bg-[#1c2d4a] min-h-[220px] sm:min-h-[240px] md:min-h-[260px] flex items-center p-6 sm:p-8 md:p-7 lg:p-9 group shadow-sm transition-all duration-300 hover:shadow-md">
          {/* 4K Background Image (Right-aligned with gradient blend) */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/banners/alpina_watch_4k.jpg"
              alt="Meet Alpinerx Blue New Version"
              fill
              className="object-cover object-[75%_center] group-hover:scale-105 transition-transform duration-700 ease-out"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
              quality={90}
            />
            {/* Gradient Overlay for 100% Crystal-Clear Text Readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#1c2d4a]/95 via-[#1c2d4a]/80 to-transparent w-full sm:w-[70%] md:w-[75%]" />
          </div>

          {/* Crisp Vector Typography (Left) */}
          <div className="relative z-10 max-w-[70%] sm:max-w-[62%] md:max-w-[65%] flex flex-col justify-center space-y-2 sm:space-y-3">
            <h3 className="text-xl sm:text-2xl lg:text-[27px] font-bold text-white leading-tight font-sans tracking-tight drop-shadow-xs">
              Meet Alpinerx Blue New Version
            </h3>

            <p className="text-white/85 text-xs sm:text-[13px] leading-relaxed line-clamp-2">
              It&apos;s a long established fact that a reader.
            </p>

            <div className="pt-1 sm:pt-2">
              <Link
                href="/product-listing"
                className="inline-block px-5 sm:px-7 py-2 sm:py-2.5 bg-white hover:bg-gray-100 text-gray-900 text-xs sm:text-sm font-semibold tracking-wide shadow-sm transition-all duration-200 transform hover:-translate-y-0.5 cursor-pointer"
                aria-label="Shop Meet Alpinerx Blue New Version"
              >
                Shop Now
              </Link>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            RIGHT BANNER: Toy Story Toons Small Fry (4K Ultra HD)
        ═══════════════════════════════════════════════════════════════ */}
        <div className="relative overflow-hidden  bg-[#c9511b] min-h-[220px] sm:min-h-[240px] md:min-h-[260px] flex items-center p-6 sm:p-8 md:p-7 lg:p-9 group shadow-sm transition-all duration-300 hover:shadow-md">
          {/* 4K Background Image (Right-aligned with gradient blend) */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/banners/toystory_orange_4k.jpg"
              alt="Toy Story Toons Small Fry"
              fill
              className="object-cover object-[80%_center] group-hover:scale-105 transition-transform duration-700 ease-out"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
              quality={90}
            />
            {/* Gradient Overlay for 100% Crystal-Clear Text Readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#d8581e]/95 via-[#d8581e]/80 to-transparent w-full sm:w-[70%] md:w-[75%]" />
          </div>

          {/* Crisp Vector Typography (Left) */}
          <div className="relative z-10 max-w-[70%] sm:max-w-[62%] md:max-w-[65%] flex flex-col justify-center space-y-2 sm:space-y-3">
            <h3 className="text-xl sm:text-2xl lg:text-[27px] font-bold text-white leading-tight font-sans tracking-tight drop-shadow-xs">
              Toy Story Toons Small Fry
            </h3>

            <p className="text-white/85 text-xs sm:text-[13px] leading-relaxed line-clamp-2">
              It&apos;s a long established fact that a reader.
            </p>

            <div className="pt-1 sm:pt-2">
              <Link
                href="/product-listing"
                className="inline-block px-5 sm:px-7 py-2 sm:py-2.5 bg-white hover:bg-gray-100 text-gray-900 text-xs sm:text-sm font-semibold tracking-wide shadow-sm transition-all duration-200 transform hover:-translate-y-0.5 cursor-pointer"
                aria-label="Shop Toy Story Toons Small Fry"
              >
                Shop Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
