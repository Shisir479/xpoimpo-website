"use client";

import { useState } from "react";
import { Heart, ArrowLeftRight, ShoppingCart, Check } from "lucide-react";
import SmartImage from "@/components/shared/SmartImage";
import { trackSelectItem, trackAddToCart, trackAddToWishlist } from "@/utils/gtm";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { addToCart } from "@/redux/featured/cart/cartSlice";
import {
  toggleWishlistItem,
  selectIsInWishlist,
} from "@/redux/featured/wishlist/wishlistSlice";
import toast from "react-hot-toast";
import Link from "next/link";

type RemoteProduct = {
  _id?: string;
  id?: string;
  slug?: string;
  name?: string;
  title?: string;
  label?: string;
  featuredImg?: string | string[];
  image?: string;
  price?: number | string;
  mrp?: number | string;
  sale?: number | string;
  brandAndCategories?: {
    brand?: string | { name: string };
    categories?: Array<{ name: string }>;
  };
  productInfo?: {
    price?: number;
    salePrice?: number;
  };
  description?: {
    name?: string;
  };
};

type ProductCardProps = { product: RemoteProduct };

const ProductCard = ({ product }: ProductCardProps) => {
  const dispatch = useAppDispatch();
  const [isAdding, setIsAdding] = useState(false);
  const [compared, setCompared] = useState(false);

  const featured = product?.featuredImg;
  const imgSrc =
    (Array.isArray(featured) ? featured[0] : featured) ||
    product?.image ||
    "/placeholder.png";

  const numericPrice =
    typeof product?.price === "number"
      ? product.price
      : typeof product?.price === "string"
      ? Number(product.price)
      : product?.productInfo?.salePrice || product?.productInfo?.price || 0;

  const numericMRP =
    typeof product?.mrp === "number"
      ? product.mrp
      : typeof product?.mrp === "string"
      ? Number(product.mrp)
      : product?.productInfo?.price || numericPrice;

  const discountPercent =
    numericMRP > numericPrice
      ? Math.round(((numericMRP - numericPrice) / numericMRP) * 100)
      : 0;

  const productName =
    product?.name ||
    product?.title ||
    product?.label ||
    product?.description?.name ||
    "Product";

  const productIdStr = String(product?._id || product?.id || "");
  const productUrl = `/product-details?id=${encodeURIComponent(productIdStr)}`;

  const isInWishlist = useAppSelector(selectIsInWishlist(productIdStr));

  const handleProductClick = () => {
    if (productIdStr) {
      trackSelectItem({
        item_id: productIdStr,
        item_name: productName,
        price: numericPrice,
        item_category:
          typeof product?.brandAndCategories?.categories?.[0] === "object"
            ? product.brandAndCategories.categories[0].name
            : product?.brandAndCategories?.categories?.[0] || "General",
        item_brand:
          typeof product?.brandAndCategories?.brand === "string"
            ? product.brandAndCategories.brand
            : product?.brandAndCategories?.brand?.name || "Unknown",
        affiliation: "Milkomart Online Store",
      });
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!productIdStr) {
      toast.error("Invalid product");
      return;
    }

    setIsAdding(true);
    const cartItem = {
      productId: productIdStr,
      productName: productName,
      productImage: imgSrc,
      unitPrice: numericPrice,
      quantity: 1,
      color: "Default",
      size: "One Size",
    };

    dispatch(addToCart(cartItem));
    toast.success(`${productName} added to cart!`);

    trackAddToCart({
      item_id: productIdStr,
      item_name: cartItem.productName,
      price: numericPrice,
      quantity: 1,
      item_category:
        typeof product?.brandAndCategories?.categories?.[0] === "object"
          ? product.brandAndCategories.categories[0].name
          : product?.brandAndCategories?.categories?.[0] || "General",
      item_brand:
        typeof product?.brandAndCategories?.brand === "string"
          ? product.brandAndCategories.brand
          : product?.brandAndCategories?.brand?.name || "Unknown",
      affiliation: "Milkomart Online Store",
    });

    setTimeout(() => {
      setIsAdding(false);
    }, 600);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!productIdStr) return;

    const wishlistItem = {
      productId: productIdStr,
      name: productName,
      price: numericPrice,
      image: imgSrc,
      category:
        typeof product?.brandAndCategories?.categories?.[0] === "object"
          ? product.brandAndCategories.categories[0].name
          : product?.brandAndCategories?.categories?.[0] || "General",
      slug: product?.slug,
    };

    dispatch(toggleWishlistItem(wishlistItem));

    if (!isInWishlist) {
      toast.success("Added to wishlist!");
      trackAddToWishlist({
        item_id: productIdStr,
        item_name: wishlistItem.name,
        price: numericPrice,
        item_category: wishlistItem.category,
      });
    } else {
      toast.success("Removed from wishlist!");
    }
  };

  const handleToggleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCompared((prev) => !prev);
    if (!compared) {
      toast.success("Product added to compare list!");
    } else {
      toast.success("Product removed from compare list!");
    }
  };

  return (
    <div className="group relative h-full flex flex-col justify-between bg-white rounded-lg p-3 transition-all duration-300 border-2 border-transparent hover:border-[#a855f7] hover:shadow-lg">
      <div>
        {/* Image Container with Top-Right Action Buttons & Add to Cart Overlay */}
        <div className="relative aspect-square w-full overflow-hidden rounded-md bg-[#f8f9fa] flex items-center justify-center">
          {/* Discount Badge (if any) */}
          {discountPercent > 0 && (
            <div className="absolute top-2 left-2 z-20">
              <span className="bg-[#e11d48] text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded shadow-sm">
                -{discountPercent}%
              </span>
            </div>
          )}

          {/* Action Buttons (Wishlist & Compare) top-right */}
          <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5">
            {/* Wishlist Button */}
            <button
              onClick={handleToggleWishlist}
              className={`w-8 h-8 rounded flex items-center justify-center transition-all duration-200 bg-white shadow-sm border border-gray-100 ${
                isInWishlist
                  ? "text-red-500 bg-red-50"
                  : "text-gray-500 hover:text-red-500 hover:bg-gray-50"
              }`}
              title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
              aria-label="Wishlist"
            >
              <Heart
                className={`w-4 h-4 transition-transform duration-200 ${
                  isInWishlist ? "fill-current scale-110" : "hover:scale-110"
                }`}
              />
            </button>

            {/* Compare Button */}
            {/* <button
              onClick={handleToggleCompare}
              className={`w-8 h-8 rounded flex items-center justify-center transition-all duration-200 bg-white shadow-sm border border-gray-100 ${
                compared
                  ? "text-[#a855f7] bg-purple-50"
                  : "text-gray-500 hover:text-[#a855f7] hover:bg-gray-50"
              }`}
              title={compared ? "Remove from compare" : "Compare product"}
              aria-label="Compare"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button> */}
          </div>

          {/* Product Image Link */}
          <Link
            href={productUrl}
            onClick={handleProductClick}
            className="relative w-full h-full block p-4 group-hover:scale-105 transition-transform duration-300"
          >
            <SmartImage
              src={imgSrc}
              alt={productName}
              fill
              className="object-contain p-2"
              sizes="(max-width: 640px) 50vw, (max-width: 1280px) 25vw, 20vw"
              quality={85}
              placeholder="empty"
            />
          </Link>

          {/* "Add to cart" Bar at Bottom of Image */}
          <button
            onClick={handleAddToCart}
            className="absolute bottom-0 inset-x-0 z-20 bg-[#3a3a3a] hover:bg-[#222222] text-white font-semibold text-xs sm:text-sm py-2.5 px-3 flex items-center justify-center gap-1.5 transition-colors duration-200 shadow-sm cursor-pointer"
            aria-label="Add to cart"
          >
            {isAdding ? (
              <>
                <Check className="w-4 h-4 text-green-400 animate-bounce" />
                <span className="text-green-400">Added!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5 opacity-80" />
                <span>Add to cart</span>
              </>
            )}
          </button>
        </div>

        {/* Product Title Section */}
        <div className="mt-3 text-center px-1">
          <Link
            href={productUrl}
            onClick={handleProductClick}
            className="block hover:text-[#a855f7] transition-colors"
            title={productName}
          >
            <h3 className="text-[#333333] font-medium text-xs sm:text-sm leading-snug line-clamp-2 min-h-[2.4rem]">
              {productName}
            </h3>
          </Link>
        </div>
      </div>

      {/* Product Price Section */}
      <div className="mt-2 text-center">
        <div className="flex items-center justify-center gap-2">
          <span className="text-[#a855f7] font-bold text-sm sm:text-base md:text-lg">
            ৳{Math.round(numericPrice).toLocaleString("en-US")}
          </span>
          {numericMRP > numericPrice && (
            <span className="text-gray-400 text-xs sm:text-sm line-through">
              ৳{Math.round(numericMRP).toLocaleString("en-US")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
