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

// ─── Fallback Sample Products if API products are empty ──────────────────────
const SAMPLE_NEW_ARRIVALS = [
  {
    _id: "na-1",
    name: "Microsoft Xbox One S Controller – Gears 5 Kait Edition",
    image: "https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=400&q=80",
    price: 109,
    mrp: 139,
    rating: 4.5,
    sold: 8,
  },
  {
    _id: "na-2",
    name: "Hair Remover Shaver with Extra Replacement Head",
    image: "https://images.unsplash.com/photo-1584990347449-399b662d51b3?w=400&q=80",
    price: 14.9,
    mrp: 29.0,
    rating: 4.8,
    sold: 4,
  },
  {
    _id: "na-3",
    name: "Swiss Beauty Ultimate 9 Color Eyeshadow Palette",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&q=80",
    price: 106,
    mrp: 120,
    rating: 5,
    sold: 2,
  },
  {
    _id: "na-4",
    name: "Prestige Delight Electric Rice Cooker 1.8-2 Litre",
    image: "https://images.unsplash.com/photo-1584990347449-399b662d51b3?w=400&q=80",
    price: 117,
    mrp: 159,
    rating: 4.7,
    sold: 3,
  },
];

const SAMPLE_BEST_SELLERS = [
  {
    _id: "bs-1",
    name: "Swiss Beauty Ultimate 9 Color Eyeshadow Palette",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&q=80",
    price: 106,
    mrp: 125,
    rating: 5,
    sold: 2,
  },
  {
    _id: "bs-2",
    name: "Sleeve Linen Blend Caro Pane Shirt For Men",
    image: "https://images.unsplash.com/photo-1584990347449-399b662d51b3?w=400&q=80",
    price: 139,
    mrp: 199,
    rating: 3.5,
    sold: 0,
  },
  {
    _id: "bs-3",
    name: "Samsung Gear 360: Samsung Gear 360 Pictures, Videos",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&q=80",
    price: 275,
    mrp: 315,
    rating: 4.2,
    sold: 1,
  },
];

export default function NewArrivalsAndBestSeller() {
  const { data: apiProducts, isLoading } = useGetAllProductsQuery();
  const dispatch = useAppDispatch();

  // Normalize Products from API
  const newArrivals = useMemo(() => {
    if (Array.isArray(apiProducts) && apiProducts.length >= 4) {
      return apiProducts.slice(0, 4).map((p) => ({
        _id: String(p._id || p.id),
        name: p.description?.name || p.name || "Product",
        image: p.featuredImg || (Array.isArray(p.gallery) && p.gallery[0]) || "/placeholder.png",
        price: p.productInfo?.salePrice || p.productInfo?.price || p.price || 0,
        mrp: p.productInfo?.price || p.mrp || 0,
        rating: p.rating || 5,
        sold: p.sold || Math.floor(Math.random() * 10) + 1,
      }));
    }
    return SAMPLE_NEW_ARRIVALS;
  }, [apiProducts]);

  const bestSellers = useMemo(() => {
    if (Array.isArray(apiProducts) && apiProducts.length >= 7) {
      return apiProducts.slice(4, 7).map((p) => ({
        _id: String(p._id || p.id),
        name: p.description?.name || p.name || "Product",
        image: p.featuredImg || (Array.isArray(p.gallery) && p.gallery[0]) || "/placeholder.png",
        price: p.productInfo?.salePrice || p.productInfo?.price || p.price || 0,
        mrp: p.productInfo?.price || p.mrp || 0,
        rating: p.rating || 4,
        sold: p.sold || Math.floor(Math.random() * 5),
      }));
    }
    return SAMPLE_BEST_SELLERS;
  }, [apiProducts]);

  const handleBestSellerAddToCart = (item: typeof SAMPLE_BEST_SELLERS[0], e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    dispatch(
      addToCart({
        productId: item._id,
        productName: item.name,
        unitPrice: Number(item.price),
        quantity: 1,
        totalAmount: Number(item.price),
        image: item.image,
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

          {/* Kitchen Utensils Lime Green Banner */}
          <div className="relative w-full rounded-sm overflow-hidden bg-[#70c918] min-h-[140px] sm:min-h-[160px] md:min-h-[175px] flex items-center p-4 sm:p-6 mb-5 shadow-xs group">
            {/* Background 4K Image */}
            <div className="absolute inset-0 z-0">
              <Image
                src="/banners/kitchen_utensils_banner.jpg"
                alt="Kitchen Utensils"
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
                Kitchen Utensils
              </h3>
              <p className="text-white/95 text-xs sm:text-sm max-w-md">
                It&apos;s a long established fact that a reader.
              </p>
              <div className="pt-1">
                <Link
                  href="/product-listing?category=kitchen"
                  className="inline-block px-6 py-1.5 sm:py-2 bg-white hover:bg-gray-100 text-gray-900 text-xs sm:text-sm font-bold shadow-sm transition-all duration-200 transform hover:-translate-y-0.5"
                >
                  Shop now
                </Link>
              </div>
            </div>
          </div>

          {/* 4 Product Cards Grid (Using Custom ProductCard) */}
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
            {bestSellers.map((item) => {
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
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
