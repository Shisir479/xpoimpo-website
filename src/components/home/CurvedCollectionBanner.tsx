"use client";

import Image from "next/image";
import Link from "next/link";

export default function CurvedCollectionBanner() {
  return (
    <section className="w-full my-6 sm:my-8 select-none">
      <div className="relative w-full rounded-sm bg-[#f2f2f4] overflow-hidden border border-gray-100/80 shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6 p-6 sm:p-8 md:p-10 lg:p-12">
          
          {/* ═══════════════════════════════════════════════════════════
              LEFT CONTENT: Subtitle + Huge Title + Description + CTA
          ═══════════════════════════════════════════════════════════ */}
          <div className="md:col-span-7 lg:col-span-7 flex flex-col items-center md:items-start text-center md:text-left space-y-3 sm:space-y-4 z-10">
            {/* Top Subtitle */}
            <span className="text-xs sm:text-sm font-bold text-gray-900 tracking-wide font-sans">
              Deal of the Week
            </span>

            {/* Main Title */}
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-black text-gray-950 tracking-tight leading-[1.15] font-sans">
              Women&apos;s Accessories <br className="hidden sm:inline" />
              Collection Get 25% Off
            </h2>

            {/* Description / Newsletter Note */}
            <p className="text-xs sm:text-sm text-gray-600 font-normal max-w-md">
              Discover the latest trends in women&apos;s accessories and elevate your style today.
            </p>

            {/* CTA Button */}
            <div className="pt-2">
              <Link
                href="/product-listing?category=womens-accessories"
                className="inline-flex items-center justify-center px-8 sm:px-9 py-2.5 sm:py-3 bg-[#18181b] hover:bg-[#eb1c24] text-white text-xs sm:text-sm font-bold rounded-sm tracking-wide transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer transform hover:-translate-y-0.5"
              >
                Shop Now
              </Link>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════
              RIGHT IMAGE: Accessories
          ═══════════════════════════════════════════════════════════ */}
          <div className="md:col-span-5 lg:col-span-5 relative w-full h-[220px] sm:h-[260px] md:h-[300px] lg:h-[340px] flex items-center justify-center">
            <Image
              src="https://images.unsplash.com/photo-1549439602-43ebca2327af?q=80&w=800&auto=format&fit=crop"
              alt="Women's Accessories - Deal of the Week"
              fill
              className="object-cover object-center rounded-lg transition-transform duration-700 ease-out hover:scale-105"
              sizes="(max-width: 768px) 100vw, 45vw"
              priority
            />
          </div>

        </div>
      </div>
    </section>
  );
}
