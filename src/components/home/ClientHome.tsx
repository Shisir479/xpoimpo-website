"use client";

import BannerSlider from "@/components/home/BannerSlider";
import FeatureMoreBar from "@/components/home/FeatureMoreBar";
import CategoryRail from "@/components/home/CategoryRail";
import FlashDeals from "@/components/home/FlashDeals";
import DualPromoBanner from "@/components/home/DualPromoBanner";
import NewArrivalsAndBestSeller from "@/components/home/NewArrivalsAndBestSeller";
import FeaturedProductCards from "@/components/home/FeaturedProductCards";
import CurvedCollectionBanner from "@/components/home/CurvedCollectionBanner";
import MobileBottomNav from "@/components/home/MobileBottomNav";
import {
  useGetAllProductsLimitedQuery,
  useGetTopReviewedProductsQuery,
} from "@/redux/featured/product/productApi";
import Discount from "../modules/category/Discount";
import TopReviewed from "../modules/category/TopReviewed";
import HomepagePopup from "./HomepagePopup";

export default function ClientHome({
  ssrProducts, ssrTopReviewed, ssrCategories, ssrSettings, ssrFeatured
}: {
  ssrProducts?: any[], ssrTopReviewed?: any[], ssrCategories?: any[], ssrSettings?: any, ssrFeatured?: any[]
}) {
  const { data: queryProducts,
    isLoading: productsLoading,
    isError: productsError,
  } = useGetAllProductsLimitedQuery({ limit: 30 }, { skip: !!ssrProducts });

  const allProducts = ssrProducts ?? queryProducts;

  const {
    data: queryTopReviewed,
    isLoading: topLoading,
    isError: topError,
  } = useGetTopReviewedProductsQuery(undefined, { skip: !!ssrTopReviewed });

  const topReviewed = ssrTopReviewed ?? queryTopReviewed;

  return (
    <main className="bg-white w-full">
      <HomepagePopup />

      {/* ── HERO: Full-Width Banner Slider ── */}
      <section className="w-full">
        <BannerSlider ssrSettings={ssrSettings} />
      </section>

      {/* ── Rest of page wrapped in max-width container ── */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">

        {/* CATEGORIES */}
        <section className="mt-6">
          <CategoryRail ssrCategories={ssrCategories} ssrProducts={allProducts} />
        </section>

        {/* DUAL PROMO BANNER SECTION */}
        <section>
          <DualPromoBanner />
        </section>

        {/* NEW ARRIVALS & BEST SELLER SECTION */}
        <section className="mt-8">
          <NewArrivalsAndBestSeller ssrProducts={allProducts} />
        </section>

        {/* FEATURED PRODUCTS */}
        <section className="mt-8">
          <FeaturedProductCards ssrFeatured={ssrFeatured} />
        </section>

        {/* FLASH DEALS SECTION */}
        <section className="mt-8">
          <FlashDeals ssrProducts={allProducts} />
        </section>

        {/* CURVED COLLECTION DEAL OF THE WEEK BANNER */}
        <section className="mt-8">
          <CurvedCollectionBanner />
        </section>

        {/* OUR PRODUCTS */}
        <section className="mt-8">
          <FeatureMoreBar
            left={{ label: "OUR PRODUCTS", href: "/discounts" }}
            right={{ label: "View ALL", href: "/discounts" }}
          />
          <div className="mt-1">
            <Discount
              data={allProducts}
              loading={productsLoading}
              error={productsError}
              title="Our Products"
              limit={30}
              showViewAll={false}
              viewAllLink="/discounts"
              showLoadMore={false}
            />
          </div>
        </section>

        {/* TOP REVIEWED */}
        <section className="mt-8 pb-10">
          <FeatureMoreBar
            left={{ label: "TOP REVIEWED", href: "/reviews" }}
            right={{ label: "View ALL", href: "/reviews" }}
          />
          <div className="mt-3">
            <TopReviewed
              data={topReviewed}
              loading={topLoading}
              error={topError}
              title="Top Reviewed Products"
              limit={6}
            />
          </div>
        </section>

      </div>

      <MobileBottomNav />
    </main>
  );
}
