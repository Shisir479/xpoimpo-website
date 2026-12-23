"use client";

import React from "react";
import Link from "next/link";
import ProductDetails from "@/components/product/ProductDetails";
import { useGetSingleProductQuery } from "@/redux/featured/product/productApi";
import { RemoteProduct } from "@/types/product";

export const normalizeProductForDetails = (data: RemoteProduct): any => {
  if (!data) {
    return {
      _id: "",
      shopId: "",
      featuredImg: "/placeholder.png",
      gallery: [],
      brandAndCategories: {
        brand: { name: "" },
        categories: [],
        tags: [],
      },
      description: {
        name: "Product Not Found",
        unit: "",
        description: "No description available",
        status: "unavailable",
        slug: "",
      },
      productType: "",
      productInfo: {
        price: 0,
        salePrice: 0,
        quantity: 0,
        sku: "",
        width: "",
        height: "",
        length: "",
      },
    };
  }

  return {
    ...(data as any),
    _id: data._id || "",
    shopId: data.shopId || "",
    featuredImg: data.featuredImg || "/placeholder.png",
    gallery: Array.isArray(data.gallery) ? data.gallery : [],
    brandAndCategories: {
      brand: data.brandAndCategories?.brand || { name: "" },
      categories: Array.isArray(data.brandAndCategories?.categories)
        ? data.brandAndCategories.categories
        : [],
      tags: Array.isArray(data.brandAndCategories?.tags)
        ? data.brandAndCategories.tags
        : [],
    },
    description: {
      ...(data.description as any),
      name: data.description?.name || "Untitled Product",
      unit: data.description?.unit || "",
      description: data.description?.description || "No description available",
      status: data.description?.status || "available",
      slug: data.description?.slug || "",
    },
    productType: data.productType || "",
    productInfo: {
      ...(data.productInfo as any),
      price: data.productInfo?.price || 0,
      salePrice: data.productInfo?.salePrice || 0,
      quantity: data.productInfo?.quantity || 0,
      sku: data.productInfo?.sku || "",
      width: data.productInfo?.width || "",
      height: data.productInfo?.height || "",
      length: data.productInfo?.length || "",
    },
    specifications: data.specifications || [],
    relatedProducts: Array.isArray(data.relatedProducts)
      ? data.relatedProducts.map((p: any) => normalizeProductForDetails(p))
      : [],
    attributes: data.attributes || [],
    variants: data.variants || [],
    productHighlights: (data as any).productHighlights || [],
    featuresAndBenefits: (data as any).featuresAndBenefits || [],
    careInstructions: (data as any).careInstructions || [],
  };
};

export function ProductDetailsError({ message }: { message: string }) {
  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <div className="text-center py-12">
        <div className="text-red-500 text-6xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h2>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => window.history.back()}
            className="bg-[#eb1c24] text-white px-6 py-2 rounded-lg hover:bg-[#c71118] transition font-medium"
          >
            Go Back
          </button>
          <Link
            href="/"
            className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailsClientFallback({ id }: { id: string }) {
  const { data, isLoading, error, isError } = useGetSingleProductQuery(id, {
    skip: !id,
  });

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-200 animate-pulse" />
            <div className="mt-4 grid grid-cols-4 gap-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-square bg-gray-200 rounded-lg animate-pulse" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded animate-pulse w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2"></div>
            <div className="h-10 bg-gray-200 rounded animate-pulse w-1/3"></div>
            <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || error) {
    return (
      <ProductDetailsError message="Failed to load product details. Please try again later." />
    );
  }

  if (!data) {
    return (
      <ProductDetailsError message="Product not found. It may have been removed or is no longer available." />
    );
  }

  return <ProductDetails product={normalizeProductForDetails(data as RemoteProduct)} />;
}

