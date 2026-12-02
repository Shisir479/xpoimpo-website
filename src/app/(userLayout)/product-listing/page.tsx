import type { Metadata } from "next";
import ProductListing from "@/components/ProductList/ProductList";
import SaveMore from "@/components/SaveMore/SaveMore";
import AppPromo from "@/components/modules/home/app-promo/AppPromo";

export const metadata: Metadata = {
  title: "Wholesale Products | Xpoimpo",
  description: "Browse wholesale products, MOQ terms, bulk pricing, and verified suppliers on Xpoimpo.",
};

export default function ProductListingPage() {
  return (
    <div className="min-h-screen bg-[#fdfdfd]">
      <ProductListing />
    </div>
  );
}
