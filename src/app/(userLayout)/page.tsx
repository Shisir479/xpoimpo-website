

import type { Metadata } from "next";
import ClientHome from "@/components/home/ClientHome";
import { HomeService } from "@/services/home.service";

export const metadata: Metadata = {
  title: "Xpoimpo | Home",
  description: "Xpoimpo is a US-based B2B wholesale marketplace connecting bulk buyers with verified manufacturers, factories, and wholesale suppliers.",
};

export default async function HomePage() {
  let allProducts: any[] = [];
  let topReviewed: any[] = [];
  let categories: any[] = [];
  let settings: any = {};
  let featured: any[] = [];
  let shops: any[] = [];
  let rfqs: any[] = [];

  try {
    const results = await Promise.allSettled([
      HomeService.getAllProductsLimited(30),
      HomeService.getTopReviewed(),
      HomeService.getCategories(),
      HomeService.getSettings(),
      HomeService.getFeaturedProducts(30),
      HomeService.getShops(30),
      HomeService.getRfqs(4),
    ]);

    if (results[0].status === "fulfilled" && results[0].value) allProducts = results[0].value;
    if (results[1].status === "fulfilled" && results[1].value) topReviewed = results[1].value;
    if (results[2].status === "fulfilled" && results[2].value) categories = results[2].value;
    if (results[3].status === "fulfilled" && results[3].value) settings = results[3].value;
    if (results[4].status === "fulfilled" && results[4].value) featured = results[4].value;
    if (results[5].status === "fulfilled" && results[5].value) shops = results[5].value;
    if (results[6].status === "fulfilled" && results[6].value) rfqs = results[6].value;
  } catch (error) {
    console.error("HomePage SSR load error handled:", error);
  }

  return (
    <ClientHome
      ssrProducts={allProducts}
      ssrTopReviewed={topReviewed}
      ssrCategories={categories}
      ssrSettings={settings}
      ssrFeatured={featured}
      ssrShops={shops}
      ssrRfqs={rfqs}
    />
  );
}
