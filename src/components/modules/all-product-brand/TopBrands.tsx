"use client";

import Image from "next/image";
import Link from "next/link";
import Marquee from "react-fast-marquee";
import { useGetAllBrandsQuery } from "@/redux/featured/brand/brandApi";
import { useAppSelector } from "@/redux/hooks";
import { selectBrands } from "@/redux/featured/brand/brandSlice";

export default function TopBrands({
  selectedBrand,
  onSelectBrand,
}: {
  selectedBrand?: string;
  onSelectBrand?: (brand: string) => void;
}) {
  const { data: apiBrands, isLoading } = useGetAllBrandsQuery();
  const reduxBrands = useAppSelector(selectBrands);

  const rawList =
    Array.isArray(apiBrands) && apiBrands.length > 0
      ? apiBrands
      : Array.isArray(reduxBrands) && reduxBrands.length > 0
      ? reduxBrands
      : [];

  const brands = rawList.map((b: any) => {
    const name = String(b.name || b.label || "Brand");
    const url =
      b.icon?.url ||
      b.logo ||
      b.image ||
      (Array.isArray(b.images) && b.images[0]?.image) ||
      "";
    return { id: String(b._id || b.id || name), name, url };
  });

  if (isLoading && brands.length === 0) {
    return (
      <div className="w-full py-8 text-center text-gray-400 text-sm">
        Loading top brands...
      </div>
    );
  }

  if (brands.length === 0) {
    return null;
  }

  // Duplicate for smooth infinite marquee loop
  const marqueeItems = [...brands, ...brands, ...brands];

  return (
    <section className="w-full my-8 select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-6 px-2">
        <div className="relative">
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight font-sans">
            Top Brands
          </h2>
          <span className="absolute -bottom-[13px] left-0 w-16 h-[3px] bg-[#eb1c24] rounded-full" />
        </div>

        <Link
          href="/product-listing"
          className="text-xs sm:text-sm font-semibold text-gray-600 hover:text-[#eb1c24] transition-colors"
        >
          View All Products
        </Link>
      </div>

      {/* Marquee Row */}
      <div className="w-full py-4 overflow-hidden bg-gray-50/70 rounded-lg border border-gray-100">
        <Marquee speed={40} gradient={false} pauseOnHover={true} loop={0}>
          {marqueeItems.map((brand, index) => {
            const isCurrentActive =
              selectedBrand &&
              selectedBrand.toLowerCase() === brand.name.toLowerCase();

            return (
              <div
                key={`${brand.id}-${index}`}
                onClick={() => onSelectBrand && onSelectBrand(brand.name)}
                className={`flex flex-col items-center justify-center mx-4 sm:mx-6 px-4 py-2 rounded-lg transition-all duration-200 cursor-pointer ${
                  isCurrentActive
                    ? "bg-white shadow-md border border-red-300 scale-105"
                    : "hover:bg-white hover:shadow-xs hover:border-gray-200"
                }`}
              >
                {brand.url ? (
                  <div className="relative w-16 sm:w-24 h-12 sm:h-16 flex items-center justify-center">
                    <Image
                      src={brand.url}
                      alt={brand.name}
                      fill
                      className="object-contain p-1"
                      sizes="(max-width: 640px) 64px, 96px"
                      unoptimized={brand.url.startsWith("http")}
                    />
                  </div>
                ) : (
                  <div className="w-16 sm:w-24 h-12 sm:h-16 bg-white rounded border border-gray-200 flex items-center justify-center p-2 text-center">
                    <span className="text-xs font-bold text-gray-800 line-clamp-2">
                      {brand.name}
                    </span>
                  </div>
                )}
                <span className="text-[11px] sm:text-xs font-medium text-gray-700 mt-1 text-center truncate max-w-[100px]">
                  {brand.name}
                </span>
              </div>
            );
          })}
        </Marquee>
      </div>
    </section>
  );
}