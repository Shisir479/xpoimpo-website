"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Building2,
  Store,
  ShieldCheck,
  Send,
  ArrowRight,
  Package,
  Clock,
  MapPin,
  CheckCircle,
  HelpCircle,
  Users,
  ChevronRight,
  Globe2,
} from "lucide-react";
import BannerSlider from "@/components/home/BannerSlider";
import CategoryRail from "@/components/home/CategoryRail";
import FeaturedProductCards from "@/components/home/FeaturedProductCards";
import ProductCard from "@/components/product/ProductCard";
import { useGetAllProductsLimitedQuery } from "@/redux/featured/product/productApi";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { getFlagUrl } from "@/data/countries";

export default function ClientHome({
  ssrProducts,
  ssrTopReviewed,
  ssrCategories,
  ssrSettings,
  ssrFeatured,
  ssrShops,
}: {
  ssrProducts?: any[];
  ssrTopReviewed?: any[];
  ssrCategories?: any[];
  ssrSettings?: any;
  ssrFeatured?: any[];
  ssrShops?: any[];
}) {
  const { data: queryProducts } = useGetAllProductsLimitedQuery(
    { limit: 20 },
    { skip: !!ssrProducts }
  );
  const { data: shopsData } = useGetAllShopsQuery(undefined);

  const allProducts = ssrProducts ?? queryProducts;
  const liveSuppliers = Array.isArray(shopsData?.data)
    ? shopsData.data
    : Array.isArray(shopsData)
    ? shopsData
    : [];
  const suppliers = (
    liveSuppliers.length > 0 ? liveSuppliers : ssrShops ?? []
  ).filter((s: any) => s?.status !== "inactive");
  const explicitRankedCount = suppliers.filter(
    (s: any) => typeof s?.sortOrder === "number" && s.sortOrder < 999999
  ).length;
  const homeSupplierLimit =
    explicitRankedCount > 3 ? Math.min(explicitRankedCount, 6) : 3;

  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const userRole = (
    (session?.user as any)?.role ||
    currentUser?.role ||
    ""
  ).toLowerCase();
  const canViewRfqFeed =
    userRole === "vendor" ||
    userRole === "seller" ||
    userRole === "admin" ||
    userRole === "super-admin";

  const [rfqList, setRfqList] = useState<any[]>([]);

  useEffect(() => {
    async function loadRfqs() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1"}/rfq`
        );
        const json = await res.json();
        const list = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json)
          ? json
          : [];
        setRfqList(list.slice(0, 3));
      } catch {
        setRfqList([]);
      }
    }
    loadRfqs();
  }, []);

  return (
    <main className="bg-[#f8f9fa] w-full space-y-16 pb-20">
      {/* ── 2. HERO SECTION WITH PRODUCT/SUPPLIER SEARCH ── */}
      <section className="relative w-full bg-white border-b">
        <BannerSlider ssrSettings={ssrSettings} />

        {/* Global Search Overlay Box */}
        {/* <div className="max-w-4xl mx-auto px-4 -mt-8 relative z-20">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200/80 p-3 sm:p-4 flex flex-col sm:flex-row items-center gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 w-full">
              <Search className="text-gray-400 shrink-0" size={18} />
              <input
                type="text"
                placeholder="Search products, suppliers, or buying requirements (RFQ)..."
                className="w-full text-xs sm:text-sm py-2 outline-none text-gray-800"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Link
                href="/product-listing"
                className="w-full sm:w-auto px-6 py-2.5 bg-[#eb1c24] hover:bg-[#c71118] text-white text-xs sm:text-sm font-bold rounded-xl transition text-center shadow"
              >
                Search B2B
              </Link>
            </div>
          </div>
        </div> */}
      </section>

      {/* ── 3. JOIN AS BUYER / BECOME A SUPPLIER ── */}

      {/* ── 4. BROWSE BUSINESS CATEGORIES ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">

        <CategoryRail ssrCategories={ssrCategories} ssrProducts={allProducts} />
      </section>

      {/* ── 5. FEATURED PRODUCTS (B2B WHOLESALE SHOWCASE) ── */}
      {/* <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <div>
            <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
              Wholesale Catalog
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">
              Featured Factory & Supplier Products
            </h2>
          </div>
          <Link
            href="/product-listing"
            className="text-xs font-bold text-gray-700 hover:text-[#eb1c24] flex items-center gap-1"
          >
            <span>Explore Catalog</span>
            <ChevronRight size={14} />
          </Link>
        </div>

        <FeaturedProductCards ssrFeatured={ssrFeatured} />
      </section> */}

      {/* ── 6. LATEST BUYING REQUESTS (RFQ FEED - VENDORS ONLY) ── */}
      {canViewRfqFeed && rfqList.length > 0 && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-gray-200/80 pb-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#eb1c24] animate-pulse" />
              Live Marketplace
            </span>
            <h2 className="text-lg sm:text-2xl font-black text-gray-900 tracking-tight animate-pulse">
              Latest Buying Requests (RFQ Feed)
            </h2>
          </div>
          <Link
            href="/rfq-feed"
            className="text-xs sm:text-sm font-bold text-[#eb1c24] hover:text-[#c71118] flex items-center gap-1 transition"
          >
            <span>View All Buying Requests</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {rfqList
            .filter((r: any) => !r.targetShopId && !r.targetProductId)
            .map((rfq: any) => {
              const buyerCountry =
                rfq.buyerCountry ||
                rfq.buyerId?.country ||
                rfq.buyerId?.address?.country ||
                "";
              const buyerFlag = getFlagUrl(
                buyerCountry,
                rfq.buyerCountryCode || rfq.buyerId?.countryCode,
                rfq.buyerCountryFlag || rfq.buyerId?.countryFlag
              );

              return (
            <div
              key={rfq._id}
              className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs hover:border-[#eb1c24]/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-gray-400 font-bold">
                    RFQ-{String(rfq._id || "").slice(-5).toUpperCase()}
                  </span>
                  <span className="text-gray-400 flex items-center gap-1 text-[11px]">
                    <Clock size={11} />{" "}
                    {rfq.createdAt
                      ? new Date(rfq.createdAt).toLocaleDateString()
                      : "Recent"}
                  </span>
                </div>
                {Array.isArray(rfq.images) && rfq.images.length > 0 && (
                  <div className="w-full h-36 rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
                    <img
                      src={rfq.images[0]}
                      alt={rfq.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <h4 className="text-sm font-bold text-gray-900 hover:text-[#eb1c24] transition line-clamp-2">
                  {rfq.title}
                </h4>
                <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
                  <span>
                    Category: <strong className="text-gray-800">{rfq.category}</strong>
                  </span>
                  {buyerCountry && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-[11px] font-bold text-gray-800 shrink-0">
                      {buyerFlag && (
                        <img
                          src={buyerFlag}
                          alt={buyerCountry}
                          className="w-3.5 h-2.5 object-cover rounded-[1px]"
                        />
                      )}
                      <span>{buyerCountry}</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Required Quantity:</span>
                  <span className="font-extrabold text-gray-900">
                    {rfq.quantity} {rfq.unit || "Pcs"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Target Budget:</span>
                  <span className="font-bold text-[#eb1c24]">
                    {rfq.targetPrice ? `৳${rfq.targetPrice}` : "Negotiable"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-gray-500">
                  <span className="flex items-center gap-1">
                    <MapPin size={11} className="text-gray-400" />{" "}
                    {rfq.deliveryLocation || buyerCountry || "Bangladesh"}
                  </span>
                </div>

                <div className="pt-1">
                  <Link
                    href="/rfq-feed"
                    className="w-full py-2.5 bg-red-50 hover:bg-[#eb1c24] text-[#eb1c24] hover:text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition duration-200"
                  >
                    <span>Quote / Send Offer</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
              );
            })}
        </div>
      </section>
      )}

      {/* ── 7. FEATURED PRODUCTS (WHOLESALE SHOWCASE) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">

        <FeaturedProductCards ssrFeatured={ssrFeatured} />
      </section>

      {/* ── 8. OUR PRODUCTS (B2B WHOLESALE CATALOG) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-gray-200/80 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
              Our Products
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Browse wholesale items from verified suppliers
            </p>
          </div>
          <Link
            href="/product-listing"
            className="text-sm font-semibold text-gray-600 hover:text-[#eb1c24] transition-colors"
          >
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 gap-3 sm:gap-4">
          {(allProducts && allProducts.length > 0 ? allProducts.slice(0, 12) : []).map((product: any, idx: number) => (
            <ProductCard key={product._id || product.id || idx} product={product} />
          ))}
        </div>
      </section>

      {/* ── 9. FEATURED SUPPLIERS ── */}
      {suppliers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-gray-200/80 pb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                Featured Verified Suppliers &amp; Factories
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Connect directly with verified wholesale manufacturers
              </p>
            </div>
            <Link
              href="/shops"
              className="text-sm font-semibold text-gray-600 hover:text-[#eb1c24] transition-colors"
            >
              View all →
            </Link>
          </div>

          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 lg:pb-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible">
            {suppliers.slice(0, homeSupplierLimit).map((shop: any, idx: number) => {
              const shopId = shop._id || shop.id || idx;
              const shopName = shop.basicInfo?.name || "Verified Supplier";
              const shopDesc = shop.basicInfo?.description || "Wholesale manufacturer and exporter on Xpoimpo";
              const rawCity = shop.shopAddress?.city;
              let city = "Bangladesh";
              if (rawCity) {
                if (typeof rawCity === "object") {
                  city = [rawCity.streetAddress, rawCity.district].filter(Boolean).join(", ") || "Bangladesh";
                } else if (typeof rawCity === "string" && rawCity.trim().startsWith("{")) {
                  try {
                    const parsed = JSON.parse(rawCity);
                    city = [parsed.streetAddress, parsed.district].filter(Boolean).join(", ") || "Bangladesh";
                  } catch {
                    city = rawCity;
                  }
                } else {
                  city = rawCity;
                }
              }
              const logo = shop.logo;
              const cover = shop.bannerImg || shop.coverImg || shop.coverImage;
              const tier = String(shop.tier || "Verified");
              const tierLower = tier.toLowerCase();
              const tierStyle =
                tierLower === "gold"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : tierLower === "silver"
                  ? "bg-slate-100 text-slate-700 border-slate-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200";
              const sinceYear = shop.createdAt
                ? new Date(shop.createdAt).getFullYear()
                : null;
              const shopHref = `/product-listing?shopId=${shopId}&shopName=${encodeURIComponent(shopName)}`;

              return (
                <Link
                  key={shopId}
                  href={shopHref}
                  className="group shrink-0 w-[82%] sm:w-[60%] lg:w-auto snap-start bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Storefront Cover Header */}
                    <div className="h-32 sm:h-40 lg:h-44 relative bg-gray-900 overflow-hidden">
                      {cover ? (
                        <Image
                          src={cover}
                          alt={`${shopName} cover`}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-gray-600">
                          <Store size={36} />
                        </div>
                      )}
                    </div>

                    {/* Overlapping Circular Logo & Tier Badge */}
                    <div className="px-5 -mt-8 relative z-10 flex items-end justify-between gap-2">
                      <div className="w-16 h-16 rounded-full bg-white border-2 border-white shadow-md flex items-center justify-center overflow-hidden relative shrink-0">
                        {logo ? (
                          <Image
                            src={logo}
                            alt={shopName}
                            fill
                            className="object-contain"
                            unoptimized
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-50 text-gray-600 flex items-center justify-center">
                            <Store size={20} />
                          </div>
                        )}
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border ${tierStyle}`}
                      >
                        <ShieldCheck size={11} />
                        {tier}
                      </span>
                    </div>

                    {/* Store Name & Location */}
                    <div className="px-5 pt-3">
                      <h4 className="font-bold text-base text-gray-900 group-hover:text-[#eb1c24] transition-colors line-clamp-1">
                        {shopName}
                      </h4>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5 line-clamp-1">
                        <MapPin size={12} className="text-gray-400 shrink-0" />
                        <span className="truncate">{city}</span>
                      </p>
                    </div>

                    {/* 3-Column Stats Row */}
                    <div className="mx-4 lg:mx-5 mt-3 lg:mt-4 py-2 lg:py-3 border-t border-b border-gray-100 grid grid-cols-3 gap-2 text-center">
                      <div>
                        <div className="text-xs font-extrabold text-gray-900 uppercase">
                          {tier}
                        </div>
                        <div className="text-[10px] text-gray-500 mt-0.5">
                          Membership
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-gray-900">
                          {Array.isArray(shop.products) ? shop.products.length : "Bulk"}
                        </div>
                        <div className="text-[10px] text-gray-500 mt-0.5">
                          Catalog
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-gray-900">
                          &lt; 4 hrs
                        </div>
                        <div className="text-[10px] text-gray-500 mt-0.5">
                          Response
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-3 lg:px-5 lg:pb-5 lg:pt-4">
                    <div className="w-full py-2.5 rounded-sm border border-gray-300 text-gray-900 group-hover:bg-[#eb1c24] group-hover:text-white group-hover:border-[#eb1c24] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors">
                      <span>Visit Storefront</span>
                      <ArrowRight size={13} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
      {/* ── 9. BECOME A SUPPLIER CTA ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-red-600 to-[#c71118] text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase">
              <Globe2 size={13} /> Expand Your Wholesale Market
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Ready to Sell Your Wholesale Products to Global Buyers?
            </h2>
            <p className="text-xs sm:text-sm text-red-100">
              Join hundreds of manufacturers and suppliers on Xpoimpo. Choose a membership plan, publish your catalog, and receive instant RFQ inquiries.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
            <Link
              href="/auth/register-vendor"
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-[#eb1c24] hover:bg-gray-100 font-black text-sm rounded-xl transition text-center shadow-lg"
            >
              Become a Supplier Today
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
