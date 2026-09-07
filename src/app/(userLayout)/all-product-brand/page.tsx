"use client";

import { useState } from "react";
import TopBrands from "@/components/modules/all-product-brand/TopBrands";
import AdidasCollection from "@/components/modules/all-product-brand/AdidasCollection";

export default function AllProductBrandPage() {
  const [selectedBrand, setSelectedBrand] = useState<string>("all");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Top Brands Marquee */}
      <TopBrands
        selectedBrand={selectedBrand}
        onSelectBrand={(brand) => setSelectedBrand(brand)}
      />

      {/* Dynamic Brand Products Collection */}
      <AdidasCollection
        activeBrand={selectedBrand}
        onBrandChange={(brand) => setSelectedBrand(brand)}
      />
    </div>
  );
}
