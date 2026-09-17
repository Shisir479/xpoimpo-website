"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, ShoppingCart, ChevronRight } from "lucide-react";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import { useAppDispatch } from "@/redux/hooks";
import { addToCart } from "@/redux/featured/cart/cartSlice";
import ProductCard from "@/components/product/ProductCard";
import toast from "react-hot-toast";

type ProductItem = {
  _id: string;
  name: string;
  image: string;
  price: number;
  mrp: number;
  rating: number;
  sold: number;
};

export default function NewArrivalsAndBestSeller({
  ssrProducts,
}: {
  ssrProducts?: any[];
}) {
  const { data: apiProducts, isLoading: isProductsLoading } =
    useGetAllProductsQuery(undefined, {
      skip: !!ssrProducts && ssrProducts.length > 0,
    });
  const dispatch = useAppDispatch();

  const productsList =
    ssrProducts && ssrProducts.length > 0 ? ssrProducts : apiProducts;

  // Normalize Products from API
  const newArrivals = useMemo<ProductItem[]>(() => {
    if (Array.isArray(productsList)) {
      return productsList.slice(0, 4).map((p: any) => ({
        _id: String(p._id || p.id || ""),
        name: p.description?.name || p.name || "Product",
        image:
          p.featuredImg ||
          (Array.isArray(p.gallery) && p.gallery[0]) ||
          "/placeholder.png",
        price:
          p.productInfo?.salePrice ||
          p.productInfo?.price ||
          p.price ||
          0,
        mrp: p.productInfo?.price || p.mrp || 0,
        rating: p.rating || 5,
        sold: p.sold || 0,
      }));
    }
    return [];
  }, [productsList]);

  const bestSellers = useMemo<ProductItem[]>(() => {
    if (Array.isArray(productsList)) {
      const items = productsList.length > 4 ? productsList.slice(4, 7) : productsList.slice(0, 3);
      return items.map((p: any) => ({
        _id: String(p._id || p.id || ""),
        name: p.description?.name || p.name || "Product",
        image:
          p.featuredImg ||
          (Array.isArray(p.gallery) && p.gallery[0]) ||
          "/placeholder.png",
        price:
          p.productInfo?.salePrice ||
          p.productInfo?.price ||
          p.price ||
          0,
        mrp: p.productInfo?.price || p.mrp || 0,
        rating: p.rating || 5,
        sold: p.sold || 0,
      }));
    }
    return [];
  }, [productsList]);

  const isLoading =
    isProductsLoading && (!productsList || productsList.length === 0);

  const handleBestSellerAddToCart = (
    item: ProductItem,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();

    dispatch(
      addToCart({
        productId: item._id,
        productName: item.name,
        unitPrice: Number(item.price),
        quantity: 1,
        productImage: item.image,
      })
    );

    toast.success(`${item.name} added to cart!`);
  };

  return (
    <section className="w-full my-8 select-none">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* ═══════════════════════════════════════════════════════════════
            LEFT COLUMN (8 Cols): "New Arrivals" + Kitchen Utensils Banner + 4 Product Cards
        ═══════════════════════════════════════════════════════════════ */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          {/* Section Header */}
          <div className="flex items-center justify-between border-b border-gray-200/90 pb-2.5 mb-5">
            <div className="relative">
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight font-sans">
                New Arrivals
              </h2>
              <div className="absolute -bottom-[11px] left-0 w-14 h-[3px] bg-[#eb1c24] rounded-full" />
            </div>

            <Link
              href="/product-listing"
              className="flex items-center gap-1 text-xs sm:text-sm font-semibold text-gray-600 hover:text-[#eb1c24] transition-colors"
            >
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Kids Foot Wear Banner */}
          <div className="relative w-full rounded-sm overflow-hidden bg-[#70c918] min-h-[140px] sm:min-h-[160px] md:min-h-[175px] flex items-center p-4 sm:p-6 mb-5 shadow-xs group">
            {/* Background 4K Image */}
            <div className="absolute inset-0 z-0">
              <Image
                src="https://images.unsplash.com/photo-1584564515943-b54cbb61836b?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                alt="Kids Foot Wear"
                fill
                className="object-cover object-center group-hover:scale-[1.02] transition-transform duration-700 ease-out"
                sizes="(max-width: 1024px) 100vw, 66vw"
                priority
              />
              {/* Lime gradient overlay for pristine text readability */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#60b310]/95 via-[#74cb18]/85 to-[#60b310]/90 pointer-events-none" />
            </div>

            {/* Banner Center Content */}
            <div className="relative z-10 w-full flex flex-col items-center justify-center text-center space-y-1.5 sm:space-y-2">
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight drop-shadow-xs">
                Kids Foot Wear
              </h3>
              <p className="text-white/95 text-xs sm:text-sm max-w-md">
                It&apos;s a long established fact that a reader.
              </p>
              <div className="pt-1">
                <Link
                  href="/product-listing?category=kids-foot-wear"
                  className="inline-block px-6 py-1.5 sm:py-2 bg-white hover:bg-gray-100 text-gray-900 text-xs sm:text-sm font-bold shadow-sm transition-all duration-200 transform hover:-translate-y-0.5"
                >
                  Shop now
                </Link>
              </div>
            </div>
          </div>

          {/* 4 Product Cards Grid (Using Custom ProductCard) */}
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 animate-pulse">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-md h-64" />
              ))}
            </div>
          ) : newArrivals.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm bg-gray-50 rounded-sm">
              No new arrivals found
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {newArrivals.map((prod) => (
                <ProductCard
                  key={prod._id}
                  product={{
                    _id: prod._id,
                    name: prod.name,
                    image: prod.image,
                    price: prod.price,
                    mrp: prod.mrp,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            RIGHT COLUMN (4 Cols): "Best Seller" + 3 Stacked Horizontal Cards
        ═══════════════════════════════════════════════════════════════ */}
        <div className="lg:col-span-4 flex flex-col">
          {/* Section Header */}
          <div className="flex items-center justify-between border-b border-gray-200/90 pb-2.5 mb-5">
            <div className="relative">
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight font-sans">
                Best Seller
              </h2>
              <div className="absolute -bottom-[11px] left-0 w-14 h-[3px] bg-[#eb1c24] rounded-full" />
            </div>

            <Link
              href="/deals"
              className="flex items-center gap-1 text-xs sm:text-sm font-semibold text-gray-600 hover:text-[#eb1c24] transition-colors"
            >
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 3 Stacked Compact Product Rows */}
          <div className="flex flex-col gap-4 flex-1 justify-between">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-28 bg-gray-100 rounded-lg animate-pulse" />
              ))
            ) : bestSellers.length === 0 ? (
              <div className="text-center py-10 text-gray-400 text-sm bg-gray-50 rounded-sm">
                No best sellers found
              </div>
            ) : (
              bestSellers.map((item) => {
              const itemUrl = `/product-details?id=${encodeURIComponent(item._id)}`;

              return (
                <div
                  key={item._id}
                  className="group flex items-center gap-4 bg-white p-3 rounded-lg border border-gray-100 hover:border-red-200 hover:shadow-md transition-all duration-300"
                >
                  {/* Left: Product Image Box */}
                  <Link
                    href={itemUrl}
                    className="relative w-24 h-24 sm:w-28 sm:h-28 bg-[#f5f5f7] rounded-md shrink-0 p-2 overflow-hidden flex items-center justify-center cursor-pointer"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 100px, 120px"
                      unoptimized={item.image.startsWith("http")}
                    />
                  </Link>

                  {/* Right: Product Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5 space-y-1.5">
                    {/* Title (2 lines) */}
                    <Link
                      href={itemUrl}
                      className="text-xs sm:text-sm font-semibold text-gray-800 group-hover:text-[#eb1c24] transition-colors line-clamp-2 leading-snug"
                      title={item.name}
                    >
                      {item.name}
                    </Link>

                    {/* Star Rating & Sold count */}
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <div className="flex items-center text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < Math.floor(item.rating)
                                ? "fill-current text-amber-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-gray-400 font-medium">
                        {item.sold} Sold
                      </span>
                    </div>

                    {/* Price */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm sm:text-base font-bold text-gray-900">
                        ৳{Number(item.price).toFixed(2)}
                      </span>
                      {item.mrp > item.price && (
                        <span className="text-xs text-gray-400 line-through">
                          ৳{Number(item.mrp).toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      onClick={(e) => handleBestSellerAddToCart(item, e)}
                      className="w-fit px-3.5 py-1.5 bg-[#222222] hover:bg-[#eb1c24] text-white text-[11px] sm:text-xs font-semibold tracking-wide rounded-sm transition-colors duration-200 flex items-center gap-1.5 shadow-xs cursor-pointer mt-1"
                    >
                      <ShoppingCart className="w-3 h-3" />
                      Add To Cart
                    </button>
                  </div>
                </div>
              );
            }))}
          </div>
        </div>
      </div>
    </section>
  );
}
