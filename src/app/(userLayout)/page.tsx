

import type { Metadata } from "next";
import ClientHome from "@/components/home/ClientHome";
import { HomeService } from "@/services/home.service";

export const metadata: Metadata = {
  title: "Milko | Home",
  description: "Milko delivers fresh, flavorful drinks powder and street food cart made with care in Bangladesh.",
};

export default async function HomePage() {
  const [allProducts, topReviewed, categories, settings, featured] = await Promise.all([
    HomeService.getAllProductsLimited(30),
    HomeService.getTopReviewed(),
    HomeService.getCategories(),
    HomeService.getSettings(),
    HomeService.getFeaturedProducts(30)
  ]);

  return (
    <ClientHome
      ssrProducts={allProducts}
      ssrTopReviewed={topReviewed}
      ssrCategories={categories}
      ssrSettings={settings}
      ssrFeatured={featured}
    />
  );
}
