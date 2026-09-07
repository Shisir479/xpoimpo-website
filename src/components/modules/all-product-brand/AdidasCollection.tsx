"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import { useGetAllBrandsQuery } from "@/redux/featured/brand/brandApi";
import { useAppSelector } from "@/redux/hooks";
import { selectAllProducts } from "@/redux/featured/product/productSlice";
import ProductCard from "@/components/product/ProductCard";
import type { IProduct } from "@/types/product";

export default function AdidasCollection({
  activeBrand,
  onBrandChange,
}: {
  activeBrand?: string;
  onBrandChange?: (brand: string) => void;
}) {
  const { data: apiProducts, isLoading: isProductsLoading } = useGetAllProductsQuery();
  const { data: apiBrands } = useGetAllBrandsQuery();
  const reduxProducts = useAppSelector(selectAllProducts);

  const [internalSelectedBrand, setInternalSelectedBrand] = useState<string>("all");

  const selectedBrand = activeBrand !== undefined ? activeBrand : internalSelectedBrand;
  const setSelectedBrand = onBrandChange || setInternalSelectedBrand;

  const rawProductsList =
    Array.isArray(apiProducts) && apiProducts.length > 0
      ? apiProducts
      : Array.isArray(reduxProducts) && reduxProducts.length > 0
      ? reduxProducts
      : [];

  // Extract all available brands
  const brandTabs = useMemo(() => {
    const brandsSet = new Set<string>();

    if (Array.isArray(apiBrands)) {
      apiBrands.forEach((b: any) => {
        const name = b.name || b.label;
        if (name && typeof name === "string") brandsSet.add(name.trim());
      });
    }

    rawProductsList.forEach((p: any) => {
      const bRaw = p.brandAndCategories?.brand;
      const bName = typeof bRaw === "string" ? bRaw : bRaw?.name;
      if (bName && typeof bName === "string" && bName.trim()) {
        brandsSet.add(bName.trim());
      }
    });

    return ["all", ...Array.from(brandsSet)];
  }, [apiBrands, rawProductsList]);

  // Filter products by selected brand
  const filteredProducts = useMemo(() => {
    if (selectedBrand === "all" || !selectedBrand) {
      return rawProductsList;
    }

    const target = selectedBrand.toLowerCase().trim();

    return rawProductsList.filter((p: any) => {
      const bRaw = p.brandAndCategories?.brand;
      const bName = typeof bRaw === "string" ? bRaw : bRaw?.name || "";
      const pName = p.description?.name || p.name || "";
      const tags = p.brandAndCategories?.tags || [];

      return (
        bName.toLowerCase().trim() === target ||
        bName.toLowerCase().includes(target) ||
        pName.toLowerCase().includes(target) ||
        tags.some((t: any) => {
          const tName = typeof t === "string" ? t : t?.name || "";
          return tName.toLowerCase() === target;
        })
      );
    });
  }, [rawProductsList, selectedBrand]);

  return (
    <section className="w-full my-8 select-none">
      {/* ── Section Header & Brand Tabs ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 pb-4 mb-6 gap-4 px-2">
        <div className="relative">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-gray-900 tracking-tight font-sans capitalize">
            {selectedBrand === "all" ? "Brand Products Collection" : `${selectedBrand} Collection`}
          </h2>
          <span className="absolute -bottom-[17px] left-0 w-20 h-[3px] bg-[#eb1c24] rounded-full" />
        </div>

        {/* Brand Pill Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {brandTabs.map((brand) => {
            const isSelected = selectedBrand.toLowerCase() === brand.toLowerCase();
            return (
              <button
                key={brand}
                onClick={() => setSelectedBrand(brand)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold capitalize shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#eb1c24] text-white shadow-xs"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {brand === "all" ? "All Brands" : brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Products Grid ── */}
      {isProductsLoading && rawProductsList.length === 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5 animate-pulse">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-lg h-72" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-gray-50 border border-gray-100 rounded-lg p-10 text-center space-y-2">
          <p className="text-sm font-bold text-gray-800">
            No products found for {selectedBrand === "all" ? "any brand" : `brand "${selectedBrand}"`}
          </p>
          <p className="text-xs text-gray-500">
            Check out other brand tabs or visit the main shop.
          </p>
          <button
            onClick={() => setSelectedBrand("all")}
            className="mt-2 px-4 py-1.5 bg-[#eb1c24] text-white text-xs font-bold rounded cursor-pointer"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
          {filteredProducts.map((product: IProduct) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {/* ── Bottom Link ── */}
      <div className="flex justify-center mt-8">
        <Link href="/product-listing">
          <Button
            variant="outline"
            className="rounded-full border border-gray-300 px-8 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-[#eb1c24] hover:text-white hover:border-[#eb1c24] transition-all cursor-pointer shadow-xs"
          >
            <span>Explore All Products</span>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
