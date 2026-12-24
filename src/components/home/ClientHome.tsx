"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { getApiBaseUrl } from "@/lib/apiConfig";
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
  Globe,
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
import RfqCard from "@/components/rfq/RfqCard";

export default function ClientHome({
  ssrProducts,
  ssrTopReviewed,
  ssrCategories,
  ssrSettings,
  ssrFeatured,
  ssrShops,
  ssrRfqs,
}: {
  ssrProducts?: any[];
  ssrTopReviewed?: any[];
  ssrCategories?: any[];
  ssrSettings?: any;
  ssrFeatured?: any[];
  ssrShops?: any[];
  ssrRfqs?: any[];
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

  const [rfqList, setRfqList] = useState<any[]>(
    Array.isArray(ssrRfqs) ? ssrRfqs.slice(0, 4) : []
  );

  useEffect(() => {
    if (Array.isArray(ssrRfqs) && ssrRfqs.length > 0) return;
    async function loadRfqs() {
      try {
        const res = await fetch(
          `${getApiBaseUrl()}/rfq`
        );
        const json = await res.json();
        const list = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json)
          ? json
          : [];
        setRfqList(list.slice(0, 4));
      } catch {
        setRfqList([]);
      }
    }
    loadRfqs();
  }, [ssrRfqs]);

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
        <div className="bg-gradient-to-r from-red-50/90 via-white to-red-50/60 border border-red-200 rounded-2xl p-5 sm:p-6 shadow-xs flex items-center justify-between gap-4">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eb1c24] text-white text-[11px] font-extrabold uppercase tracking-wider shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              Live Marketplace
            </span>
            <h2 className="text-xl sm:text-3xl font-black text-gray-900 tracking-tight">
              Latest Buying Requests (RFQ Feed)
            </h2>
            <div>
              <Link
                href="/rfq-feed"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#eb1c24] hover:bg-[#c71118] text-white text-xs sm:text-sm font-bold transition shadow-sm"
              >
                <span>View All Buying Requests</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="hidden sm:flex items-center justify-center w-20 h-20 rounded-full bg-red-100/70 border border-red-200 text-[#eb1c24] shrink-0">
            <Globe className="w-10 h-10 animate-pulse" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {rfqList
            .filter((r: any) => !r.targetShopId && !r.targetProductId)
            .map((rfq: any) => (
              <RfqCard
                key={rfq._id}
                rfq={rfq}
                ctaHref="/rfq-feed"
              />
            ))}
        </div>
      </section>
      )}

      {/* ── 7. FEATURED PRODUCTS (WHOLESALE SHOWCASE) ── */}
      {/* <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">

        <FeaturedProductCards ssrFeatured={ssrFeatured} />
      </section> */}

      {/* ── 8. OUR PRODUCTS (B2B WHOLESALE CATALOG) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-gray-200/80 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
              All Products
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
