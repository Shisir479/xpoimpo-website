"use client";

import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import CategoryProduct from "@/components/modules/category/CategoryProduct";
import BestSelling from "@/components/modules/category/BestSelling";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import { useMemo } from "react";
import type { IProduct, ProductData } from "@/types/product";
import SaveMoreSection from "@/components/modules/category/SaveMoreSection";
import AppPromo from "@/components/modules/category/AppPromo";

export default function FashionSection() {
  const { data, isLoading } = useGetAllProductsQuery();

  // Filter products by 'fashion' or similar keyword
  const fashionProducts = useMemo(() => {
    if (!data) return [];
    
    return data.filter((product: IProduct) => {
      // You can adjust this filter to match your actual fashion category ID or slug
      const productCategories = product.brandAndCategories?.categories || [];
      const isFashionCategory = productCategories.some((cat: any) => 
        cat.slug?.toLowerCase().includes('fashion') ||
        cat.name?.toLowerCase().includes('fashion') ||
        cat.name?.toLowerCase().includes('clothing') ||
        cat.name?.toLowerCase().includes('t-shirt') ||
        cat.name?.toLowerCase().includes('pant') ||
        cat.name?.toLowerCase().includes('shoe')
      );
      
      const isVariable = product.productType === 'variable';
      
      return isFashionCategory || isVariable; // Include variable products by default for testing
    });
  }, [data]);

  const normalized: ProductData[] | undefined = Array.isArray(fashionProducts)
    ? fashionProducts.map((p: any) => {
        const salePrice = Number(p.productInfo?.salePrice ?? 0);
        const regularPrice = Number(p.productInfo?.price ?? 0);
        return {
          _id: p._id,
          id: p._id,
          name: p.description?.name || "Unnamed Product",
          price: salePrice > 0 ? salePrice : regularPrice,
          salePrice: salePrice > 0 ? salePrice : undefined,
          originalPrice: salePrice > 0 ? regularPrice : undefined,
          subtitle: p.description?.description,
          image: p.featuredImg || "/placeholder.jpg",
          category: p.brandAndCategories?.categories?.[0]?.name || "Fashion",
        };
      })
    : undefined;

  return (
    <div>
      <section className="w-full bg-orange-50 rounded-2xl p-6 md:p-12 flex items-center justify-between gap-6 md:gap-10">
        <div className="flex-1 max-w-lg space-y-4">
          <Badge className="px-4 py-2 rounded-full bg-black text-white w-fit">
            ● Fashion
          </Badge>

          <h2 className="text-sm sm:text-2xl md:text-4xl font-bold leading-snug">
            Fashion & Clothing <br /> Collection
          </h2>

          <p className="text-gray-600 text-[10px] sm:text-base md:text-lg leading-relaxed">
            Discover our latest fashion collection including t-shirts, pants, shoes, and more. Available in multiple sizes and colors.
          </p>
        </div>
      </section>

      {isLoading ? (
        <div className="text-center py-20 text-gray-500">Loading Fashion Products...</div>
      ) : (
        <>
          <BestSelling data={normalized} title="Trending Fashion" />
          <CategoryProduct data={normalized} title="All Fashion Items" />
        </>
      )}
      <SaveMoreSection />
      <AppPromo />
    </div>
  );
}
