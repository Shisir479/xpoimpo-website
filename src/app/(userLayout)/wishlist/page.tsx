"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Trash2, Heart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  selectWishlistItems,
  clearWishlist,
  WishlistItem,
} from "@/redux/featured/wishlist/wishlistSlice";
import ProductCard from "@/components/product/ProductCard";
import toast from "react-hot-toast";

export default function WishlistPage() {
  const dispatch = useAppDispatch();
  const wishlistItems = useAppSelector(selectWishlistItems);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleClearAll = () => {
    if (confirm("Are you sure you want to clear your wishlist?")) {
      dispatch(clearWishlist());
      toast.success("Wishlist cleared");
    }
  };

  if (!isClient) {
    return (
      <div className="w-full max-w-6xl mx-auto p-6 min-h-[400px] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#85e449]" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-gray-200">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1b263b] flex items-center gap-3">
            <Heart className="w-7 h-7 text-red-500 fill-current" />
            My Wishlist
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {wishlistItems.length} {wishlistItems.length === 1 ? "item" : "items"} saved in your wishlist
          </p>
        </div>

        {wishlistItems.length > 0 && (
          <Button
            variant="outline"
            onClick={handleClearAll}
            className="text-red-500 border-red-200 hover:bg-red-50 text-xs sm:text-sm"
          >
            <Trash2 size={14} className="mr-1.5" />
            Clear Wishlist
          </Button>
        )}
      </div>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-16 h-16 bg-pink-50 text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-[#1b263b] mb-2">Your wishlist is empty</h3>
          <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
            Explore our products and tap the heart icon to save your favorite items without login!
          </p>
          <Link href="/product-listing">
            <Button className="bg-[#85e449] hover:bg-[#72c93d] text-white font-bold px-6 py-2.5 shadow-sm">
              Continue Shopping <ArrowRight size={16} className="ml-2 text-white" />
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
          {wishlistItems.map((item: WishlistItem) => {
            const remoteProduct = {
              _id: item.productId,
              id: item.productId,
              name: item.name,
              price: item.price,
              featuredImg: item.image,
              image: item.image,
              slug: item.slug,
              brandAndCategories: {
                categories: item.category ? [{ name: item.category }] : [],
              },
            };

            return (
              <ProductCard
                key={item.productId}
                product={remoteProduct}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
