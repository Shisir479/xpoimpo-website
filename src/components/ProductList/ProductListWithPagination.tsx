"use client";

import { useMemo, useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"
import Image from "next/image"
import { useGetPaginatedProductsQuery } from "@/redux/featured/product/productApi"
import { useGetAllCategoryQuery } from "@/redux/featured/category/categoryApi"
import { useAppDispatch, useAppSelector } from "@/redux/hooks"
import { addToCart, selectCartItems } from "@/redux/featured/cart/cartSlice"
import toast from 'react-hot-toast'
import clsx from 'clsx'
import ProductCard from "@/components/product/ProductCard"
import type { RemoteProduct } from '@/types/product'
import MobileBottomNav from "@/components/home/MobileBottomNav"
import Pagination from "./Pagination"

interface Product {
  id: string | number;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  category: string;
  size: string[];
  colors: string[];
  image: string;
}

interface FilterState {
  categories: string[];
  brands: string[];
  priceRanges: string[];
  sizes: string[];
  colors: string[];
}

// Note: filterOptions is kept for potential future use in filter UI
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const filterOptions = {
  categories: ["Men", "Women", "Kids"],
  brands: ["Adidas", "Tommy Hilfiger", "Nike", "Gucci", "Louis Vuitton"],
  priceRanges: [
    "Under ৳10,000",
    "৳10,000 – ৳30,000", 
    "৳30,000 – ৳60,000",
    "৳60,000 – ৳100,000",
    "Above ৳100,000 (৳1 Lakh +)",
  ],
  sizes: ["Large", "Small", "Medium", "XL", "XXL"],
  colors: [
    "Black", "White", "Green", "Multi-Color", 
    "Pink", "Yellow", "Red", "Grey",
  ],
};

const defaultFilters: FilterState = {
  categories: [],
  brands: [],
  priceRanges: [],
  sizes: [],
  colors: [],
};

const formatPrice = (value: number) => {
  const n = Number(value) || 0;
  return `৳${n.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

const capitalize = (s: unknown) => {
  const str = String(s ?? "").trim();
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export default function ProductListWithPagination() {
  const dispatch = useAppDispatch()
  const cartItems = useAppSelector(selectCartItems)
  
  // Note: filters and expandedSections kept for potential future filter UI implementation
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [filters] = useState<FilterState>({ ...defaultFilters })
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [expandedSections] = useState({
    categories: true,
    brands: false,
    priceRanges: false,
    sizes: false,
    colors: false,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  // RTK Query - Paginated products (no merge, fresh data each page)
  const {
    data: paginatedData,
    isLoading: apiIsLoading,
    isError: apiIsError,
    isFetching,
  } = useGetPaginatedProductsQuery({ 
    page: currentPage, 
    limit: 12, // Show 12 products per page for better grid layout
    search: searchQuery 
  });
  
  // Note: apiCategories kept for potential future category filtering
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { data: apiCategories } = useGetAllCategoryQuery();
  
  const apiProducts = paginatedData?.data || [];
  const totalPages = paginatedData?.pagination?.totalPages || 1;
  const totalItems = paginatedData?.pagination?.totalItems || 0;

  // Map API products to local Product shape
  const sourceProducts: Product[] = useMemo(() => {
    return (apiProducts as RemoteProduct[]).map((prod: RemoteProduct) => {
      const p = prod as RemoteProduct & {
        specifications?: Array<{ key?: string; value?: unknown }>;
        brandAndCategories?: {
          brand?: string | { name?: string };
          categories?: Array<{ _id?: string; name?: string; slug?: string }>;
          tags?: Array<{ name?: string }>;
        };
      };

      let brand = "";
      const bRaw = p.brandAndCategories?.brand;
      if (typeof bRaw === "string") brand = bRaw;
      else if (bRaw && typeof bRaw === "object" && typeof (bRaw as { name?: unknown }).name === "string")
        brand = (bRaw as { name?: string }).name ?? "";
      else
        brand = p.brandAndCategories?.tags?.[0]?.name ?? 
               p.brandAndCategories?.categories?.[0]?.name ?? "";

      const salePrice = Number(p.productInfo?.salePrice ?? 0);
      const regularPrice = Number(p.productInfo?.price ?? 0);
      const price = salePrice > 0 ? salePrice : regularPrice;
      const originalPrice = salePrice > 0 ? regularPrice : undefined;

      const specs = Array.isArray(p.specifications) ? p.specifications : [];
      const colors = specs
        .filter((s) => typeof s?.key === "string" && /color/i.test(s.key) && s?.value)
        .map((s) => capitalize(s.value));

      return {
        id: p._id,
        name: p.description?.name ?? "",
        brand,
        price,
        originalPrice,
        category: p.brandAndCategories?.categories?.[0]?.slug ?? 
                 p.brandAndCategories?.categories?.[0]?.name ?? "",
        size: [],
        colors,
        image: p.featuredImg ?? "/default_product.jpg",
      };
    });
  }, [apiProducts]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleFilterChange = (
    filterType: keyof FilterState,
    value: string,
    checked: boolean
  ) => {
    // Note: handleFilterChange kept for potential future filter UI implementation
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const clearAll = () => {
    // Note: clearAll kept for potential future filter UI implementation
    setCurrentPage(1);
  };

  const handleAddToCart = (product: Product, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    const cartItem = {
      productId: String(product.id),
      productName: product.name,
      productImage: product.image,
      unitPrice: product.price,
      quantity: 1,
      color: product.colors[0] || 'Default',
      size: product.size[0] || 'M',
    }

    dispatch(addToCart(cartItem))
    toast.success("Added to cart successfully!")
  }

  const isAddedToCart = (productId: string | number) => {
    const productIdStr = String(productId)
    return cartItems.some((item) => item.productId === productIdStr)
  }

  // For this pagination version, we don't apply client-side filters
  // All filtering should be done on the backend
  const filteredProducts = sourceProducts;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-screen-2xl w-full px-4 sm:px-6 lg:px-8 py-6">
        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#795548] focus:border-transparent"
            />
          </div>
        </div>

        {/* Top row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <p className="text-sm text-gray-600">
            Showing page <span className="font-medium">{currentPage}</span> of{" "}
            <span className="font-medium">{totalPages}</span> ({totalItems} total products)
          </p>
        </div>

        <div className="flex gap-6 lg:gap-8">
          {/* Product Grid */}
          <main className="flex-1">
            {apiIsLoading ? (
              <div className="bg-white border rounded-lg p-8 text-center">
                Loading products...
              </div>
            ) : apiIsError ? (
              <div className="bg-white border rounded-lg p-8 text-center">
                Failed to load products.
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white border rounded-lg p-8 text-center">
                <p className="text-sm text-gray-600">
                  {searchQuery ? `No products found for "${searchQuery}"` : "No products found."}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                  {filteredProducts.map((product) => {
                    const transformedProduct = {
                      _id: String(product.id),
                      name: product.name,
                      image: product.image,
                      price: product.price,
                      mrp: product.originalPrice || product.price,
                      label: product.brand,
                    };
                    return (
                      <ProductCard key={product.id} product={transformedProduct} />
                    );
                  })}
                </div>
                
                {/* Pagination */}
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  isLoading={isFetching}
                />
              </>
            )}
          </main>
        </div>
      </div>

      <MobileBottomNav />
    </div>
  );
}