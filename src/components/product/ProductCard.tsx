"use client";

import { Heart, MessageSquareText, ShieldCheck, Store } from "lucide-react";
import SmartImage from "@/components/shared/SmartImage";
import {
  toggleWishlistItem,
  selectIsInWishlist,
} from "@/redux/featured/wishlist/wishlistSlice";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import toast from "react-hot-toast";
import Link from "next/link";

type PopulatedShop = {
  _id?: string;
  id?: string;
  name?: string;
  basicInfo?: {
    name?: string;
  };
  tier?: string;
  logo?: string;
};

type RemoteProduct = {
  _id?: string;
  id?: string;
  slug?: string;
  name?: string;
  title?: string;
  label?: string;
  shopId?: string | PopulatedShop;
  shopName?: string;
  vendorName?: string;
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
    moq?: number;
    supplyAbility?: string;
  };
  description?: {
    name?: string;
  };
};

type ProductCardProps = { product: RemoteProduct };

const ProductCard = ({ product }: ProductCardProps) => {
  const dispatch = useAppDispatch();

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

  const productName =
    product?.name ||
    product?.title ||
    product?.label ||
    product?.description?.name ||
    "Wholesale Product";

  const productIdStr = String(product?._id || product?.id || "");
  const productUrl = `/product-details?id=${encodeURIComponent(productIdStr)}`;

  const shopObj =
    typeof product?.shopId === "object" && product?.shopId !== null
      ? product.shopId
      : null;
  const shopIdStr = shopObj?._id
    ? String(shopObj._id)
    : shopObj?.id
    ? String(shopObj.id)
    : typeof product?.shopId === "string"
    ? product.shopId
    : "";
  const directVendorName =
    shopObj?.basicInfo?.name ||
    shopObj?.name ||
    product?.shopName ||
    product?.vendorName ||
    "";

  const { data: shopsData } = useGetAllShopsQuery(undefined, {
    skip: Boolean(directVendorName || !shopIdStr),
  });
  const shopsList = Array.isArray(shopsData)
    ? shopsData
    : Array.isArray((shopsData as any)?.data)
    ? (shopsData as any).data
    : [];
  const matchedShop =
    !directVendorName && shopIdStr
      ? shopsList.find((s: any) => String(s?._id || s?.id) === shopIdStr)
      : null;
  const vendorName = directVendorName || matchedShop?.basicInfo?.name || "";

  const isInWishlist = useAppSelector(selectIsInWishlist(productIdStr));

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
          : product?.brandAndCategories?.categories?.[0] || "Wholesale",
      slug: product?.slug,
    };

    dispatch(toggleWishlistItem(wishlistItem));

    if (!isInWishlist) {
      toast.success("Added to sourcing shortlist!");
    } else {
      toast.success("Removed from shortlist!");
    }
  };

  return (
    <div className="group relative h-full flex flex-col justify-between bg-white rounded-xl p-3 transition-all duration-300 border border-gray-200/90 hover:border-[#eb1c24]/50 hover:shadow-lg">
      <div>
        {/* Image Container with Top-Right Shortlist Button & Inquiry Overlay */}
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-[#f8f9fa] flex items-center justify-center">
          {/* B2B MOQ Badge */}
          <div className="absolute top-2 left-2 z-20">
            <span className="bg-gray-900/85 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs uppercase tracking-wider">
              MOQ: {product?.productInfo?.moq || 50} Pcs
            </span>
          </div>

          {/* Action Button (Save / Shortlist) */}
          <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5 transition-all duration-300 opacity-0 transform translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none group-hover:pointer-events-auto">
            <button
              onClick={handleToggleWishlist}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 bg-white shadow-md border border-gray-100 cursor-pointer ${
                isInWishlist
                  ? "text-[#eb1c24] bg-red-50"
                  : "text-gray-500 hover:text-[#eb1c24] hover:bg-gray-50"
              }`}
              title={isInWishlist ? "Remove from shortlist" : "Add to shortlist"}
              aria-label="Shortlist"
            >
              <Heart
                className={`w-4 h-4 transition-transform duration-200 ${
                  isInWishlist ? "fill-current scale-110 text-[#eb1c24]" : "hover:scale-110"
                }`}
              />
            </button>
          </div>

          {/* Product Image Link */}
          <Link
            href={productUrl}
            className="relative w-full h-full block p-4 pb-8 md:pb-4 group-hover:scale-105 transition-transform duration-300"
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

          {/* "Send Inquiry" Bar at Bottom of Image */}
          <Link
            href={productUrl}
            className="absolute bottom-0 inset-x-0 z-20 bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold text-xs py-2 px-3 flex items-center justify-center gap-1.5 shadow-md transition-all duration-300 transform translate-y-0 opacity-100 md:translate-y-full md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
          >
            <MessageSquareText size={14} />
            <span>Send Inquiry</span>
          </Link>
        </div>

        {/* Product Title & Vendor Section */}
        <div className="mt-3 text-left px-1">
          <Link
            href={productUrl}
            className="block hover:text-[#eb1c24] transition-colors"
            title={productName}
          >
            <h3 className="text-gray-900 hover:text-[#eb1c24] transition-colors font-semibold text-xs sm:text-sm leading-snug line-clamp-2 h-9 sm:h-10">
              {productName}
            </h3>
          </Link>
          {vendorName && (
            <Link
              href={
                shopIdStr
                  ? `/product-listing?shopId=${encodeURIComponent(shopIdStr)}&shopName=${encodeURIComponent(vendorName)}`
                  : "/shops"
              }
              className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-[#eb1c24] transition-colors max-w-full"
              title={vendorName}
            >
              <Store className="w-3 h-3 text-gray-400 shrink-0" />
              <span className="truncate">{vendorName}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Product Price & Wholesale Details Section */}
      <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between text-left px-1">
        <div>
          <span className="text-[11px] text-gray-400 block font-medium">Wholesale Price</span>
          <span className="text-[#eb1c24] font-black text-sm sm:text-base">
            ${numericPrice.toLocaleString("en-US", { maximumFractionDigits: 2 })}
          </span>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
            <ShieldCheck size={11} /> Verified
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
