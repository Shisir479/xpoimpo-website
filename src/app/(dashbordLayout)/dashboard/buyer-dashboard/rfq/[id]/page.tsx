"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import {
  ArrowLeft,
  Award,
  Phone,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function BuyerRfqQuotesPage() {
  const params = useParams();
  const router = useRouter();
  const rfqId = params?.id as string;

  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const reduxToken = useAppSelector((state: any) => state.auth?.token);
  const token =
    reduxToken ||
    (session as any)?.accessToken ||
    (session as any)?.user?.accessToken;

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";

  const [rfq, setRfq] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [sortBy, setSortBy] = useState<"price_asc" | "delivery_asc" | "moq_asc">("price_asc");
  const [maxPrice, setMaxPrice] = useState("");
  const [maxDays, setMaxDays] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    const fetchRfq = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${baseUrl}/rfq`, {
          credentials: "include",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        const json = await res.json();
        const list = Array.isArray(json?.data) ? json.data : [];
        const found = list.find((r: any) => String(r._id) === String(rfqId));
        setRfq(found || null);
      } catch {
        setRfq(null);
      } finally {
        setLoading(false);
      }
    };
    if (rfqId) fetchRfq();
  }, [baseUrl, token, rfqId]);

  const proposals = useMemo(() => {
    const raw = Array.isArray(rfq?.proposals) ? [...rfq.proposals] : [];
    const filtered = raw.filter((p: any) => {
      if (maxPrice && Number(p.offeredPrice) > Number(maxPrice)) return false;
      if (maxDays && Number(p.deliveryTimeDays) > Number(maxDays)) return false;
      return true;
    });
    filtered.sort((a: any, b: any) => {
      if (sortBy === "price_asc") return Number(a.offeredPrice || 0) - Number(b.offeredPrice || 0);
      if (sortBy === "delivery_asc")
        return Number(a.deliveryTimeDays || 999) - Number(b.deliveryTimeDays || 999);
      return Number(a.minimumOrderQuantity || 0) - Number(b.minimumOrderQuantity || 0);
    });
    return filtered;
  }, [rfq, maxPrice, maxDays, sortBy]);

  const lowestPrice = useMemo(() => {
    const raw = Array.isArray(rfq?.proposals) ? rfq.proposals : [];
    if (raw.length === 0) return null;
    return Math.min(...raw.map((p: any) => Number(p.offeredPrice || Infinity)));
  }, [rfq]);

  const totalPages = Math.max(1, Math.ceil(proposals.length / pageSize));
  const paginated = proposals.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6">
      <button
        onClick={() => router.push("/dashboard/buyer-dashboard")}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-[#eb1c24] transition cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>Back to Buyer Dashboard</span>
      </button>

      {loading ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-xs text-gray-400">
          Loading quotations...
        </div>
      ) : !rfq ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-sm font-bold text-gray-600">
          RFQ not found.
        </div>
      ) : (
        <>
          {/* RFQ Summary */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#eb1c24]">
                {rfq.category || "RFQ"} • {rfq.status || "open"}
              </span>
              <h1 className="text-xl font-black text-gray-900 mt-0.5">{rfq.title}</h1>
              <p className="text-xs text-gray-500 mt-1">
                Required: <strong>{rfq.quantity} {rfq.unit}</strong> • Target Price:{" "}
                <strong className="text-[#eb1c24]">
                  {rfq.targetPrice ? `৳${rfq.targetPrice}` : "Negotiable"}
                </strong>
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black text-gray-900">
                {rfq.proposals?.length || 0}
              </div>
              <div className="text-[11px] text-gray-500 font-semibold">
                Total Quotations Received
              </div>
            </div>
          </div>

          {/* Sort & Filter Bar */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <SlidersHorizontal size={14} className="text-gray-500" />
              <span className="font-bold text-gray-700">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as any);
                  setPage(1);
                }}
                className="border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:border-[#eb1c24]"
              >
                <option value="price_asc">Lowest Price</option>
                <option value="delivery_asc">Fastest Delivery</option>
                <option value="moq_asc">Lowest MOQ</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <input
                type="number"
                placeholder="Max Price (৳)"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                className="w-32 border border-gray-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#eb1c24]"
              />
              <input
                type="number"
                placeholder="Max Delivery (Days)"
                value={maxDays}
                onChange={(e) => {
                  setMaxDays(e.target.value);
                  setPage(1);
                }}
                className="w-40 border border-gray-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-[#eb1c24]"
              />
            </div>
          </div>

          {/* Quotations Table */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 border-b text-[11px] font-bold uppercase text-gray-500">
                  <tr>
                    <th className="p-4">Vendor / Shop</th>
                    <th className="p-4">Offered Price</th>
                    <th className="p-4">MOQ</th>
                    <th className="p-4">Delivery</th>
                    <th className="p-4">Note</th>
                    <th className="p-4">Contact</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-10 text-center text-gray-400">
                        No quotations match your filter.
                      </td>
                    </tr>
                  ) : (
                    paginated.map((p: any, idx: number) => {
                      const isBest =
                        lowestPrice !== null && Number(p.offeredPrice) === lowestPrice;
                      const shopName =
                        p.shopId?.basicInfo?.name || p.vendorId?.name || "Vendor";
                      const phone =
                        p.vendorId?.contactNo || p.shopId?.shopSetting?.contactNo;
                      return (
                        <tr key={idx} className="hover:bg-gray-50/70 transition">
                          <td className="p-4 font-bold text-gray-900">
                            <div className="flex items-center gap-2">
                              <span>{shopName}</span>
                              {isBest && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                  <Award size={10} />
                                  Best Offer
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4 font-black text-[#eb1c24]">
                            ৳{p.offeredPrice} / {p.unit || rfq.unit}
                          </td>
                          <td className="p-4 font-semibold text-gray-700">
                            {p.minimumOrderQuantity}
                          </td>
                          <td className="p-4 text-gray-700">
                            {p.deliveryTimeDays} Days
                          </td>
                          <td className="p-4 text-gray-500 max-w-xs truncate">
                            {p.note || "—"}
                          </td>
                          <td className="p-4">
                            <div className="space-y-1">
                              {phone ? (
                                <a
                                  href={`tel:${phone}`}
                                  className="inline-flex items-center gap-1 text-[#eb1c24] font-bold hover:underline"
                                >
                                  <Phone size={12} />
                                  {phone}
                                </a>
                              ) : (
                                <span className="text-gray-400">N/A</span>
                              )}
                              {p.vendorId?.email && (
                                <a
                                  href={`mailto:${p.vendorId.email}`}
                                  className="block text-[11px] text-gray-600 hover:text-[#eb1c24] hover:underline"
                                >
                                  ✉️ {p.vendorId.email}
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="p-4 border-t flex items-center justify-between text-xs text-gray-600">
                <span>
                  Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({proposals.length} quotes)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="p-1.5 border rounded-lg disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="p-1.5 border rounded-lg disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
