"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useGetAllProductsLimitedQuery } from "@/redux/featured/product/productApi";
import type { IProduct } from "@/types/product";
import { CheckCircle2, Download, Plus, X, Send } from "lucide-react";
import toast from "react-hot-toast";

/* ---------- safe access helpers ---------- */
function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object";
}
function getProp(o: unknown, k: string): unknown {
  return isRecord(o) && k in o ? (o as Record<string, unknown>)[k] : undefined;
}
function getStr(o: unknown, k: string): string | undefined {
  const v = getProp(o, k);
  return typeof v === "string" ? v : undefined;
}
function getArray(o: unknown, k: string): unknown[] {
  const v = getProp(o, k);
  return Array.isArray(v) ? v : [];
}

/* ---------- product helpers ---------- */
function productId(p: IProduct): string {
  const id =
    getStr(p as unknown, "_id") ??
    getStr(p as unknown, "id") ??
    getStr(p as unknown, "slug") ??
    "";
  return String(id);
}

function productTitle(p: IProduct): string {
  return (
    getStr(p as unknown, "name") ??
    (isRecord(getProp(p as unknown, "description"))
      ? getStr(getProp(p as unknown, "description"), "name")
      : undefined) ??
    getStr(p as unknown, "title") ??
    getStr(p as unknown, "label") ??
    "Product"
  );
}

function isValidImageUrl(src: string): boolean {
  try {
    const u = new URL(src);
    const ok = u.protocol === "http:" || u.protocol === "https:";
    if (!ok) return false;
    const looksImg = /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(u.pathname);
    const known =
      /res\.cloudinary\.com$|images\.unsplash\.com$|picsum\.photos$/.test(
        u.hostname
      );
    return looksImg || known;
  } catch {
    return false;
  }
}

function productImage(p: IProduct): string | undefined {
  const feat = getProp(p as unknown, "featuredImg");
  const gal = getProp(p as unknown, "gallery");
  const image = getStr(p as unknown, "image");

  if (typeof feat === "string" && isValidImageUrl(feat)) return feat;
  if (Array.isArray(feat)) {
    const f = feat.find((x) => typeof x === "string" && isValidImageUrl(x));
    if (typeof f === "string") return f;
  }
  if (Array.isArray(gal)) {
    const g = gal.find((x) => typeof x === "string" && isValidImageUrl(x));
    if (typeof g === "string") return g;
  }
  if (image && isValidImageUrl(image)) return image;
  return undefined;
}

export default function FeaturedProductCards({
  ssrFeatured,
}: {
  ssrFeatured?: any[];
}) {

  // Fetch featured products
  const { data: queryData } = useGetAllProductsLimitedQuery(
    { limit: 30, isFeatured: true },
    { skip: !!ssrFeatured }
  );
  const prodData = ssrFeatured ?? queryData;

  const allProducts = useMemo<IProduct[]>(
    () => (Array.isArray(prodData) ? prodData : []),
    [prodData]
  );

  const matched = useMemo(() => {
    const featured = allProducts.filter(
      (p) => !!getProp(p as unknown, "isFeatured")
    );
    return featured.length > 0 ? featured : allProducts;
  }, [allProducts]);

  const router = useRouter();
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const reduxToken = useAppSelector((state: any) => state.auth?.token);
  const token =
    reduxToken ||
    (session as any)?.accessToken ||
    (session as any)?.user?.accessToken;
  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id;

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [quoteTargets, setQuoteTargets] = useState<any[]>([]);
  const [quoteQty, setQuoteQty] = useState("100");
  const [quotePrice, setQuotePrice] = useState("");
  const [quoteNote, setQuoteNote] = useState("");
  const [submittingQuote, setSubmittingQuote] = useState(false);

  const openQuoteModal = (productsToQuote: any[]) => {
    if (!userId) {
      toast.error("Please login first to request a quotation");
      router.push("/auth/login");
      return;
    }
    if (productsToQuote.length === 0) {
      toast.error("Please select at least one product");
      return;
    }
    setQuoteQty(String(productsToQuote[0]?.productInfo?.moq || 100));
    setQuotePrice("");
    setQuoteNote("");
    setQuoteTargets(productsToQuote);
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quoteTargets.length === 0) return;
    setSubmittingQuote(true);
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";
    try {
      await Promise.all(
        quoteTargets.map((p: any) => {
          const pid = productId(p);
          const title = productTitle(p);
          const shopId =
            typeof p?.shopId === "object" ? p.shopId?._id : p?.shopId;
          const catName =
            p?.brandAndCategories?.categories?.[0]?.name || "Wholesale";
          return fetch(`${baseUrl}/rfq`, {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              buyerId: userId,
              title: `Product Inquiry: ${title}`,
              category: catName,
              quantity: Number(quoteQty) || 1,
              unit: "Pieces",
              targetPrice: quotePrice ? Number(quotePrice) : undefined,
              description: quoteNote || `Quotation request for ${title}`,
              targetProductId: pid,
              ...(shopId ? { targetShopId: shopId } : {}),
            }),
          });
        })
      );
      toast.success(
        quoteTargets.length > 1
          ? `Quotation requests sent to ${quoteTargets.length} vendors!`
          : "Quotation request sent to vendor!"
      );
      setQuoteTargets([]);
      setSelectedIds([]);
    } catch {
      toast.error("Failed to send quotation request");
    } finally {
      setSubmittingQuote(false);
    }
  };

  if (matched.length === 0) {
    return null;
  }

  const displayProducts = matched.slice(0, 10);
  const allSelected =
    displayProducts.length > 0 &&
    displayProducts.every((p) => selectedIds.includes(productId(p)));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(displayProducts.map((p) => productId(p)));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleExportCSV = () => {
    const rows = [
      ["Product Name", "SKU", "MOQ", "Price"],
      ...displayProducts.map((p: any) => [
        productTitle(p),
        p?.productInfo?.sku || "N/A",
        `${p?.productInfo?.moq || 1} pcs`,
        `${p?.productInfo?.salePrice || p?.productInfo?.price || 0}`,
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "featured-products.csv";
    a.click();
  };

  return (
    <section className="w-full space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
        <div>
          <h2 className="font-bold text-xl sm:text-2xl tracking-tight text-gray-900">
            Featured Products
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Top wholesale items ready for bulk quotation
          </p>
        </div>

        <Link
          href="/product-listing"
          className="text-sm font-semibold text-gray-600 hover:text-[#eb1c24] transition-colors"
        >
          View all →
        </Link>
      </div>

      <div className="bg-white border border-gray-200 rounded-sm overflow-hidden shadow-xs">
        {/* Mobile Stacked Cards */}
        <div className="md:hidden divide-y divide-gray-200">
          {displayProducts.map((p: any) => {
            const pid = productId(p);
            const title = productTitle(p);
            const img = productImage(p);
            const sku = p?.productInfo?.sku || `RM-${pid.slice(-5).toUpperCase()}`;
            const moq = p?.productInfo?.moq || 1;
            const price = p?.productInfo?.salePrice || p?.productInfo?.price || 0;
            const catName =
              p?.brandAndCategories?.categories?.[0]?.name || "Wholesale";
            const isChecked = selectedIds.includes(pid);

            return (
              <div key={`mob-${pid}`} className="p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleSelect(pid)}
                    className="mt-1 rounded border-gray-300 cursor-pointer"
                  />
                  <Link
                    href={`/product-details?id=${pid}`}
                    className="flex items-start gap-3 flex-1 min-w-0"
                  >
                    <div className="w-16 h-16 rounded-sm bg-gray-100 border border-gray-200 overflow-hidden relative shrink-0">
                      {img && (
                        <Image
                          src={img}
                          alt={title}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-gray-900 line-clamp-1">
                        {title}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        SKU: {sku}
                      </div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-sm bg-gray-100 text-gray-700 text-[11px] font-semibold">
                        {catName}
                      </span>
                    </div>
                  </Link>
                </div>

                <div className="pl-7 space-y-1 text-xs text-gray-600">
                  <div>
                    MOQ: <strong className="text-gray-900">{moq} pcs</strong>
                  </div>
                  <div>
                    Price: <strong className="text-gray-900">${Number(price).toLocaleString()}</strong>
                  </div>
                  <div>
                    Lead Time: <strong className="text-gray-900">{p?.productInfo?.leadTime || "7 - 15 days"}</strong>
                  </div>
                </div>

                <div className="pl-7">
                  <button
                    type="button"
                    onClick={() => openQuoteModal([p])}
                    className="w-full py-2 rounded-sm border border-gray-300 bg-white hover:bg-[#eb1c24] hover:text-white hover:border-[#eb1c24] text-gray-800 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Add to Quote</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-700 font-bold text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4 w-12">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="rounded border-gray-300 cursor-pointer"
                  />
                </th>
                <th className="p-4">Product Information</th>
                <th className="p-4">MOQ</th>
                <th className="p-4">Price</th>
                <th className="p-4">Lead Time</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {displayProducts.map((p: any) => {
                const pid = productId(p);
                const title = productTitle(p);
                const img = productImage(p);
                const sku = p?.productInfo?.sku || `RM-${pid.slice(-5).toUpperCase()}`;
                const moq = p?.productInfo?.moq || 1;
                const price = p?.productInfo?.salePrice || p?.productInfo?.price || 0;
                const catName =
                  p?.brandAndCategories?.categories?.[0]?.name || "Wholesale";
                const isChecked = selectedIds.includes(pid);

                return (
                  <tr key={pid} className="hover:bg-gray-50/70 transition">
                    <td className="p-3.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleSelect(pid)}
                        className="rounded border-gray-300 cursor-pointer"
                      />
                    </td>
                    <td className="p-3.5">
                      <Link
                        href={`/product-details?id=${pid}`}
                        className="flex items-center gap-3 group"
                      >
                        <div className="w-16 h-16 rounded-sm bg-gray-100 border border-gray-200 overflow-hidden relative shrink-0">
                          {img && (
                            <Image
                              src={img}
                              alt={title}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          )}
                        </div>
                        <div>
                          <div className="text-sm sm:text-base font-bold text-gray-900 group-hover:text-[#eb1c24] transition line-clamp-1">
                            {title}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            SKU: {sku}
                          </div>
                          <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-sm bg-gray-100 text-gray-700 text-[11px] font-semibold">
                            {catName}
                          </span>
                        </div>
                      </Link>
                    </td>
                    <td className="p-3.5 font-semibold text-gray-700">
                      {moq} pcs
                    </td>
                    <td className="p-3.5 font-black text-gray-900">
                      ${Number(price).toLocaleString()}
                    </td>
                    <td className="p-3.5 text-gray-600">
                      {p?.productInfo?.leadTime || "7 - 15 days"}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openQuoteModal([p])}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-gray-300 bg-white hover:bg-[#eb1c24] hover:text-white hover:border-[#eb1c24] text-gray-800 font-bold text-xs sm:text-sm transition cursor-pointer"
                      >
                        <Plus size={13} />
                        <span>Add to Quote</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bottom Action Bar */}
        <div className="bg-[#111827] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 size={15} className="text-[#eb1c24]" />
            <span>{selectedIds.length} items selected</span>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                const selected = displayProducts.filter((p) =>
                  selectedIds.includes(productId(p))
                );
                openQuoteModal(selected);
              }}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-sm bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold transition cursor-pointer text-center"
            >
              Add Selected to Quote →
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="w-full sm:w-auto px-3.5 py-2.5 sm:py-2 rounded-sm border border-white/25 hover:bg-white/10 text-white font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Request Quotation Modal (Single or Bulk Selected Products) */}
      {quoteTargets.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-base font-black text-gray-900">
                  Request Quotation ({quoteTargets.length}{" "}
                  {quoteTargets.length === 1 ? "Product" : "Products"})
                </h3>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                  {quoteTargets.map((p) => productTitle(p)).join(", ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuoteTargets([])}
                className="p-1 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleQuoteSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Quantity (Pieces) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={quoteQty}
                    onChange={(e) => setQuoteQty(e.target.value)}
                    className="w-full border rounded-sm p-2.5 outline-none focus:border-[#eb1c24]"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Target Price ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Optional"
                    value={quotePrice}
                    onChange={(e) => setQuotePrice(e.target.value)}
                    className="w-full border rounded-sm p-2.5 outline-none focus:border-[#eb1c24]"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Message / Specifications
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe your requirements, packaging, or delivery terms..."
                  value={quoteNote}
                  onChange={(e) => setQuoteNote(e.target.value)}
                  className="w-full border rounded-sm p-2.5 outline-none focus:border-[#eb1c24]"
                />
              </div>
              <button
                type="submit"
                disabled={submittingQuote}
                className="w-full py-2.5 bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold rounded-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Send size={14} />
                <span>
                  {submittingQuote ? "Sending..." : "Send Quotation Request"}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}