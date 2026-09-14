import type { Metadata } from "next";
import ProductListing from "@/components/ProductList/ProductList";
import SaveMore from "@/components/SaveMore/SaveMore";
import AppPromo from "@/components/modules/home/app-promo/AppPromo";

export const metadata: Metadata = {
  title: "Products Collection | Rong Maya",
  description: "Browse our extensive collection of high-quality drinks, powders, snacks, and gadgets at best prices in Bangladesh.",
};

export default function ProductListingPage() {
  return (
    <div className="min-h-screen bg-[#fdfdfd]">
      <ProductListing />
    </div>
  );
}
