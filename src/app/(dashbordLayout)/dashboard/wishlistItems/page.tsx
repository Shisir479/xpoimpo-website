"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Heart,
  Trash2,
  ShoppingCart,
  ArrowRight,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  selectWishlistItems,
  removeFromWishlist,
  clearWishlist,
  type WishlistItem,
} from "@/redux/featured/wishlist/wishlistSlice";
import { addToCart } from "@/redux/featured/cart/cartSlice";
import Image from "next/image";
import toast from "react-hot-toast";

export default function DashboardWishlistPage() {
  const dispatch = useAppDispatch();
  const wishlistItems = useAppSelector(selectWishlistItems);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleAddToCart = (item: WishlistItem) => {
    dispatch(
      addToCart({
        productId: item.productId,
        productName: item.name,
        unitPrice: item.price,
        quantity: 1,
        productImage: item.image,
      })
    );
    toast.success(`"${item.name}" কার্টে যোগ করা হয়েছে!`);
  };

  const handleRemove = (productId: string, name: string) => {
    dispatch(removeFromWishlist(productId));
    toast.success(`"${name}" উইশলিস্ট থেকে সরানো হয়েছে`);
  };

  const handleClearAll = () => {
    if (confirm("আপনি কি সম্পূর্ণ উইশলিস্ট মুছে ফেলতে চান?")) {
      dispatch(clearWishlist());
      toast.success("উইশলিস্ট খালি করা হয়েছে");
    }
  };

  if (!isClient) {
    return (
      <div className="w-full min-h-[300px] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-200 border-t-[#eb1c24] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 flex items-center gap-2">
              <Heart className="w-6 h-6 text-red-500 fill-current" />
              <span>My Wishlist</span>
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#eb1c24] text-xs font-bold">
              {wishlistItems.length} {wishlistItems.length === 1 ? "Item" : "Items"}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage your saved products and easily add them to your cart.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {wishlistItems.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearAll}
              className="text-red-500 border-red-200 hover:bg-red-50 text-xs font-bold h-10 rounded-xl"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              Clear All
            </Button>
          )}

          <Link href="/product-listing">
            <Button className="bg-[#eb1c24] hover:bg-red-700 text-white text-xs font-bold h-10 px-4 rounded-xl shadow-xs gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Explore Products</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Wishlist Items Content */}
      {wishlistItems.length === 0 ? (
        <div className="py-16 px-4 text-center bg-white rounded-3xl border border-dashed border-gray-200 shadow-xs space-y-4">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
            <Heart className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Your wishlist is empty</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
              You haven&apos;t added any products to your wishlist yet. Explore our dairy & grocery items and click the heart icon!
            </p>
          </div>
          <Link href="/product-listing">
            <Button className="bg-[#eb1c24] hover:bg-red-700 text-white text-xs font-bold rounded-xl h-11 px-6 shadow-md gap-2">
              <ShoppingBag className="w-4 h-4" />
              <span>Continue Shopping</span>
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {wishlistItems.map((item: WishlistItem) => (
            <Card
              key={item.productId}
              className="group bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md hover:border-red-200 transition-all overflow-hidden flex flex-col justify-between"
            >
              <div className="p-3.5 relative">
                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => handleRemove(item.productId, item.name)}
                  className="absolute top-5 right-5 z-10 w-7 h-7 rounded-full bg-white/90 border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 flex items-center justify-center transition-all shadow-xs"
                  title="Remove from wishlist"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                {/* Product Image */}
                <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-gray-50 border border-gray-100 mb-3">
                  <Image
                    src={item.image || "/default_product.jpg"}
                    alt={item.name}
                    fill
                    className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 768px) 100vw, 250px"
                    unoptimized={item.image?.startsWith("http")}
                  />
                </div>

                {/* Info */}
                <div className="space-y-1">
                  {item.category && (
                    <span className="text-[10px] font-bold text-[#eb1c24] uppercase tracking-wider block">
                      {item.category}
                    </span>
                  )}
                  <h3 className="font-bold text-xs sm:text-sm text-gray-900 line-clamp-2 min-h-[36px]">
                    <Link
                      href={`/product-details/${item.slug || item.productId}`}
                      className="hover:text-[#eb1c24] transition-colors"
                    >
                      {item.name}
                    </Link>
                  </h3>
                </div>
              </div>

              {/* Price and Add to Cart Footer */}
              <div className="p-3.5 pt-0 border-t border-gray-100 mt-2 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] text-gray-400 block uppercase font-bold">
                    Price
                  </span>
                  <span className="text-sm sm:text-base font-black text-gray-900">
                    ৳{item.price.toFixed(0)}
                  </span>
                </div>

                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleAddToCart(item)}
                  className="bg-gray-900 hover:bg-[#eb1c24] text-white text-xs font-bold rounded-xl h-9 px-3.5 gap-1.5 shadow-xs transition-colors"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Add to Cart</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
