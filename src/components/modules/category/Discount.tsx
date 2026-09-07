"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import type { IProduct, ProductData } from "@/types/product";
import { toUIList, type UIProduct } from "@/types/ui";

import ProductCard from "@/components/product/ProductCard";

// 🔒 Props: API shape বা UI shape – দুইটাই সাপোর্ট
type Props = {
  data?: Array<IProduct | ProductData>;
  loading?: boolean;
  error?: boolean;
  title?: string;
  limit?: number;
  showViewAll?: boolean;
  viewAllLink?: string;
  showLoadMore?: boolean;
};

const formatBDT = (n: number) =>
  `৳${Math.max(0, Number.isFinite(n) ? Math.round(n) : 0)}`;



export default function Discount({
  data = [],
  loading,
  
  title = "Up to 10% Discount",
  limit = 6,
  showViewAll = false,
  viewAllLink = "/discounts",
  showLoadMore = true,
}: Props) {
  const [displayLimit, setDisplayLimit] = useState(limit);
  
  // সবসময় UIProduct লিস্ট বানিয়ে নেই (API/ProductData → UI)
  const items: UIProduct[] = useMemo(() => {
    const list = toUIList(Array.isArray(data) ? data : []);
    return list;
  }, [data]);

  const hasMore = items.length > displayLimit;

  // Loader
  if (loading) {
    return (
      <section className="w-full py-4">
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
          {Array.from({ length: limit }).map((_, i) => (
            <div key={i} className="h-[300px] w-full rounded-md bg-gray-100 animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  // Show only actual data, no fallback
  const dataset = items.slice(0, displayLimit);

  return (
    <section className="w-full py-2 sm:py-4">
      {dataset.length === 0 ? (
        <div className="text-center py-10 text-gray-400 text-sm bg-gray-50 rounded-sm">
          <p>No products available</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
        {dataset.map((p) => {
          const transformedProduct = {
            _id: p.id,
            name: p.title,
            image: p.image,
            price: p.salePrice || p.price,
            mrp: p.price,
          };
          return (
            <ProductCard key={p.id} product={transformedProduct} />
          );
        })}
        </div>
      )}
      
      <div className="flex justify-center items-center gap-4 mt-8">
        {hasMore && showLoadMore && (
          <Button
            onClick={() => setDisplayLimit(prev => prev + 30)}
            className="px-8 py-2.5 bg-[#1b263b] hover:bg-[#85e449] hover:text-[#1b263b] text-white font-bold text-sm rounded-xl transition-all duration-300 shadow-md"
          >
            Load More...
          </Button>
        )}
        {showViewAll && (
          <Link href={viewAllLink}>
            <Button
              variant="outline"
              className="px-8 py-2.5 bg-white border-2 border-[#1b263b] text-[#1b263b] hover:bg-[#85e449] hover:border-[#85e449] font-bold text-sm rounded-xl transition-all duration-300 shadow-sm flex items-center gap-2"
            >
              View All
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        )}
      </div>
    </section>
  );
}
