import type { Metadata } from "next";
import ProductDetails from "@/components/product/ProductDetails";
import ProductDetailsClientFallback, {
  ProductDetailsError,
  normalizeProductForDetails,
} from "@/components/product/ProductDetailsClientFallback";
import { FALLBACK } from "@/components/home/ProductSixGrid";
import { SERVER_API_URL } from "@/lib/apiConfig";
import type { RemoteProduct } from "@/types/product";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Product Details | Xpoimpo",
  description: "View wholesale product specifications, MOQ, and send direct sourcing inquiries on Xpoimpo.",
};

type PageProps = {
  searchParams: Promise<{ id?: string | string[] }>;
};

export default async function ProductDetailsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const rawId = resolvedParams?.id;
  const id = Array.isArray(rawId) ? rawId[0] || "" : rawId || "";

  if (!id) {
    return (
      <ProductDetailsError message="Invalid product ID. Please check the product link." />
    );
  }

  const isFallbackId = ["f1", "f2", "f3", "f4", "f5", "f6"].includes(id);
  if (isFallbackId) {
    const fallbackProduct = FALLBACK.find((p) => p._id === id);
    if (fallbackProduct) {
      return (
        <ProductDetails
          product={normalizeProductForDetails(fallbackProduct as RemoteProduct)}
        />
      );
    }
  }

  try {
    const res = await fetch(`${SERVER_API_URL}/product/${encodeURIComponent(id)}`, {
      cache: "no-store",
    });

    if (res.ok) {
      const json = await res.json();
      const product = json?.data ?? (json?._id ? json : null);
      if (product) {
        return (
          <ProductDetails
            product={normalizeProductForDetails(product as RemoteProduct)}
          />
        );
      }
      return (
        <ProductDetailsError message="Product not found. It may have been removed or is no longer available." />
      );
    }
  } catch (err) {
    console.error("[ProductDetailsPage SSR] Failed to load product:", err);
  }

  return <ProductDetailsClientFallback id={id} />;
}
