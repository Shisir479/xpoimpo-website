"use client";

import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/redux/hooks";
import { selectAllProducts } from "@/redux/featured/product/productSlice";
import { IProduct } from "@/types/product";
import ProductCard from "@/components/product/ProductCard";
import Link from "next/link";

export default function AdidasCollection() {
  // Get products from Redux
  const products = useAppSelector(selectAllProducts);

  if (!products.length)
    return <p className="text-center py-4">Loading products...</p>;

  return (
    <section className="w-full py-12">
      {/* Header */}
      <div className="flex md:items-center justify-between mb-8 gap-4 px-2">
        <h2 className="md:text-3xl text-xl font-bold">Adidas Collection</h2>
        <Link href="/product-listing">
          <Button
            variant="outline"
            className="rounded-[12px] border border-gray-300 px-6 py-3 text-sm md:text-base font-medium flex items-center gap-2 hover:bg-gray-100 transition cursor-pointer"
          >
            Go To Collection
            <ChevronRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 px-2 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-4">
        {products.map((product: IProduct) => {
          const transformedProduct = {
            _id: product._id,
            name:
              (typeof product.name === "string" && product.name) ||
              (product.description &&
              typeof product.description === "object" &&
              "name" in product.description
                ? String((product.description as Record<string, unknown>).name)
                : (product as any).title || "Product"),
            image:
              (typeof product.image === "string" && product.image) ||
              (typeof product.featuredImg === "string" &&
                product.featuredImg) ||
              "/placeholder.png",
            price:
              typeof product?.price === "number"
                ? product.price
                : product.productInfo &&
                  typeof product.productInfo === "object" &&
                  "salePrice" in product.productInfo &&
                  product.productInfo.salePrice
                ? Number(product.productInfo.salePrice)
                : product.productInfo &&
                  typeof product.productInfo === "object" &&
                  "price" in product.productInfo
                ? Number(product.productInfo.price)
                : 0,
            mrp:
              product.productInfo &&
              typeof product.productInfo === "object" &&
              "price" in product.productInfo
                ? Number(product.productInfo.price)
                : typeof product?.price === "number"
                ? product.price
                : 0,
          };

          return <ProductCard key={product._id} product={transformedProduct} />;
        })}
      </div>
    </section>
  );
}
