"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useGetAllOrdersQuery } from "@/redux/featured/order/orderApi";
import type { IOrder, LineTotals } from "@/types/order";
import {
  statusLabel,
  statusBadgeClass,
  trackingNumber,
  formatFullDateTime,
  displayCustomer,
  customerPhone,
  customerAddress,
  paymentMethodLabel,
  extractOrderItems,
  toOrderLines,
  orderTotal,
  ymd,
} from "@/utils/order";
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  Copy,
  Printer,
  MapPin,
  Phone,
  User,
  ShoppingBag,
  CreditCard,
  Banknote,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Check,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialQuery =
    searchParams.get("tracking") ||
    searchParams.get("orderId") ||
    searchParams.get("id") ||
    "";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [copiedTracking, setCopiedTracking] = useState(false);

  const {
    data: allOrders,
    isLoading,
    isFetching,
    refetch,
  } = useGetAllOrdersQuery();

  useEffect(() => {
    if (initialQuery) {
      setSearchQuery(initialQuery);
      setActiveQuery(initialQuery);
    }
  }, [initialQuery]);

  // ─── Find matching order ──────────────────────────────────────────────────
  const matchedOrder = useMemo<IOrder | null>(() => {
    if (!allOrders || !activeQuery.trim()) return null;
    const q = activeQuery.trim().toLowerCase();

    const found = allOrders.find((ord) => {
      const id = ord._id?.toLowerCase() || "";
      const trk = trackingNumber(ord)?.toLowerCase() || "";
      const phone = (customerPhone(ord) || "").replace(/\D/g, "");
      const cleanQ = q.replace(/\D/g, "");

      if (id === q || id.endsWith(q) || id.slice(-8) === q) return true;
      if (trk === q || trk.includes(q)) return true;
      if (cleanQ && cleanQ.length >= 8 && phone.includes(cleanQ)) return true;
      return false;
    });

    return found || null;
  }, [allOrders, activeQuery]);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) {
      toast.error("অনুগ্রহ করে ট্র্যাকিং নম্বর বা অর্ডার আইডি লিখুন");
      return;
    }
    setActiveQuery(searchQuery.trim());
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTracking(true);
    toast.success(`${label} copied!`);
    setTimeout(() => setCopiedTracking(false), 2000);
  };

  const currentStatus = matchedOrder ? statusLabel(matchedOrder) : "Pending";
  const items = useMemo(() => (matchedOrder ? extractOrderItems(matchedOrder) : []), [matchedOrder]);
  const grandTotal = matchedOrder ? orderTotal(matchedOrder) : 0;
  const customerName = matchedOrder ? displayCustomer(matchedOrder) : "";
  const phone = matchedOrder ? customerPhone(matchedOrder) : "";
  const address = matchedOrder ? customerAddress(matchedOrder) : "";
  const paymentMethod = matchedOrder ? paymentMethodLabel(matchedOrder) : "Cash on Delivery";
  const trkNum = matchedOrder ? trackingNumber(matchedOrder) : "";

  const lines = matchedOrder ? toOrderLines(matchedOrder.orderInfo) : [];
  const firstLineTotals: LineTotals | undefined = lines[0]?.totalAmount;
  const subtotal = useMemo(() => {
    if (firstLineTotals?.subTotal) return firstLineTotals.subTotal;
    return items.reduce((sum, it) => sum + it.subtotal, 0);
  }, [firstLineTotals, items]);

  const shippingAmount = useMemo(() => {
    if (firstLineTotals?.shipping?.type === "free") return 0;
    const diff = grandTotal - subtotal + (firstLineTotals?.discount || 0) - (firstLineTotals?.tax || 0);
    return diff > 0 ? diff : 0;
  }, [firstLineTotals, grandTotal, subtotal]);

  // Stepper calculations
  const statusStep = useMemo(() => {
    if (!matchedOrder) return 1;
    if (matchedOrder.isCancelled) return -1;
    const s = currentStatus.toLowerCase();
    if (s === "cancelled") return -1;
    if (s === "delivered" || s === "completed") return 4;
    if (s === "shipped" || s === "out for delivery" || s === "at local facility") return 3;
    if (s === "processing") return 2;
    return 1;
  }, [matchedOrder, currentStatus]);

  const steps = [
    {
      title: "অর্ডার গ্রহণ",
      titleEn: "Order Placed",
      desc: "Order has been confirmed",
      icon: Package,
      step: 1,
    },
    {
      title: "প্রসেসিং ও প্যাকেজিং",
      titleEn: "Processing",
      desc: "Items packed and ready",
      icon: Clock,
      step: 2,
    },
    {
      title: "ডেলিভারির পথে",
      titleEn: "On the Way",
      desc: "Shipped to local hub",
      icon: Truck,
      step: 3,
    },
    {
      title: "ডেলিভারি সম্পন্ন",
      titleEn: "Delivered",
      desc: "Package handed over",
      icon: CheckCircle2,
      step: 4,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* ─── Hero Section ─── */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm text-center space-y-4">
          <div className="w-14 h-14 bg-red-50 text-[#eb1c24] rounded-2xl flex items-center justify-center mx-auto ring-8 ring-red-50/60">
            <Truck className="w-7 h-7" />
          </div>

          <div>
            <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
              REAL-TIME ORDER TRACKING
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 mt-1">
              অর্ডার ট্র্যাকিং (Track Your Order)
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 max-w-lg mx-auto mt-2 leading-relaxed">
              আপনার ট্র্যাকিং নম্বর, অর্ডার আইডি অথবা মোবাইল নম্বর দিয়ে অর্ডারের সর্বশেষ অবস্থা ও ডেলিভারি অগ্রগতি যাচাই করুন।
            </p>
          </div>

          {/* Search Box */}
          <form
            onSubmit={handleSearch}
            className="max-w-xl mx-auto pt-2 flex flex-col sm:flex-row gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="যেমন: TRK-XXXX, অর্ডার আইডি বা মোবাইল নম্বর"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 text-xs sm:text-sm rounded-2xl border border-gray-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#eb1c24]/20 focus:border-[#eb1c24] transition-all"
              />
            </div>
            <Button
              type="submit"
              disabled={isLoading || isFetching}
              className="bg-[#eb1c24] hover:bg-red-700 text-white font-bold h-12 px-7 rounded-2xl text-xs sm:text-sm shadow-md transition-all shrink-0"
            >
              {isFetching ? "খোঁজা হচ্ছে..." : "ট্র্যাক করুন"}
            </Button>
          </form>

          {/* Helpful Quick Link Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs text-gray-500">
            <span>সরাসরি দেখুন:</span>
            <Link
              href="/dashboard/orders"
              className="text-[#eb1c24] font-bold hover:underline bg-red-50 px-2.5 py-1 rounded-full"
            >
              আমার সকল অর্ডার (My Orders)
            </Link>
          </div>
        </div>

        {/* ─── Result Section ─── */}
        {isLoading ? (
          <div className="py-16 text-center space-y-3 bg-white rounded-3xl p-8 border border-gray-100">
            <div className="w-10 h-10 border-3 border-red-200 border-t-[#eb1c24] rounded-full animate-spin mx-auto" />
            <p className="text-xs text-gray-500 font-medium">অর্ডার ডাটা লোড হচ্ছে...</p>
          </div>
        ) : activeQuery && !matchedOrder ? (
          <div className="p-8 sm:p-12 text-center bg-white rounded-3xl border border-gray-100 shadow-sm space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              কোনো অর্ডার খুঁজে পাওয়া যায়নি
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
              &quot;<strong>{activeQuery}</strong>&quot; দিয়ে কোনো অর্ডার পাওয়া যায়নি। অনুগ্রহ করে আপনার ইনভয়েস বা এসএমএস-এ থাকা সঠিক ট্র্যাকিং নম্বরটি প্রদান করুন।
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link href="/dashboard/orders">
                <Button variant="outline" className="rounded-xl text-xs font-semibold">
                  ড্যাশবোর্ডে অর্ডার দেখুন
                </Button>
              </Link>
              <Link href="/contact-us">
                <Button className="bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-semibold">
                  হেল্পলাইন ও সাপোর্ট
                </Button>
              </Link>
            </div>
          </div>
        ) : matchedOrder ? (
          /* ─── MATCHED ORDER DETAILS ─── */
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-3 duration-300">
            {/* Top Bar Summary Card */}
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-gray-500">Order</span>
                  <span className="font-black text-lg text-gray-900">
                    #{matchedOrder._id.slice(-8).toUpperCase()}
                  </span>
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider ${statusBadgeClass(
                      currentStatus
                    )}`}
                  >
                    {currentStatus}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                  <span>তারিখ: {formatFullDateTime(matchedOrder.createdAt)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => copyText(trkNum, "Tracking Number")}
                  className="rounded-xl text-xs font-semibold gap-1.5 h-10 border-gray-200"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedTracking ? "Copied" : "Copy Tracking"}</span>
                </Button>

                <Button
                  type="button"
                  size="sm"
                  onClick={() => window.open(`/invoice/${matchedOrder._id}`, "_blank")}
                  className="rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold gap-1.5 h-10 shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>ইনভয়েস প্রিন্ট</span>
                </Button>
              </div>
            </div>

            {/* Tracking Progress Stepper Card */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#eb1c24]" />
                  <span>ডেলিভারি ট্র্যাকিং স্ট্যাটাস</span>
                </h3>
                <div className="text-xs font-mono bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg text-gray-700">
                  TRK: <strong>{trkNum}</strong>
                </div>
              </div>

              {statusStep === -1 ? (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-800">
                  <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                  <div>
                    <h4 className="font-bold text-sm text-rose-900">এই অর্ডারটি বাতিল করা হয়েছে (Cancelled)</h4>
                    <p className="text-xs text-rose-700 mt-0.5">
                      অর্ডারটি বাতিল হওয়ার কারণ জানতে বা রিফান্ডের তথ্যের জন্য আমাদের কাস্টমার কেয়ারে যোগাযোগ করুন।
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative flex flex-col sm:flex-row justify-between gap-6 sm:gap-2 pt-2">
                  {/* Desktop connecting line */}
                  <div className="hidden sm:block absolute top-6 left-10 right-10 h-1 bg-gray-100 -z-0 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-700"
                      style={{
                        width: `${Math.min(100, Math.max(0, ((statusStep - 1) / 3) * 100))}%`,
                      }}
                    />
                  </div>

                  {steps.map((st) => {
                    const isCompleted = statusStep >= st.step;
                    const isCurrent = statusStep === st.step;
                    const IconComponent = st.icon;

                    return (
                      <div
                        key={st.step}
                        className="flex sm:flex-col items-center gap-3 sm:gap-2.5 text-left sm:text-center relative z-1 flex-1"
                      >
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold transition-all duration-300 shrink-0 ${
                            isCompleted
                              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200"
                              : isCurrent
                              ? "bg-[#eb1c24] text-white ring-4 ring-red-100 shadow-lg shadow-red-200"
                              : "bg-gray-100 text-gray-400 border border-gray-200"
                          }`}
                        >
                          {isCompleted && statusStep > st.step ? (
                            <Check className="w-6 h-6 stroke-[3]" />
                          ) : (
                            <IconComponent className="w-5 h-5" />
                          )}
                        </div>

                        <div>
                          <div
                            className={`text-xs sm:text-sm font-bold ${
                              isCompleted || isCurrent ? "text-gray-900" : "text-gray-400"
                            }`}
                          >
                            {st.title}
                          </div>
                          <div className="text-[11px] text-gray-500 hidden sm:block">
                            {st.desc}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Items Card */}
            <div className="bg-white p-6 sm:p-7 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#eb1c24]" />
                  <span>অর্ডারের পণ্যসমূহ ({items.length})</span>
                </h3>
              </div>

              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="flex items-center gap-4 p-3.5 rounded-2xl bg-gray-50/70 border border-gray-200/70"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-gray-200 relative shrink-0">
                      <Image
                        src={item.image || "/default_product.jpg"}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                        unoptimized={item.image?.startsWith("http")}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xs sm:text-sm text-gray-900 line-clamp-1">
                        {item.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-xs text-gray-500 font-medium">
                          ৳{item.price.toFixed(0)} × {item.quantity}
                        </span>
                        {item.variant && (
                          <span className="text-[10px] font-semibold bg-white border border-gray-200 text-gray-600 px-2 py-0.5 rounded-md">
                            {item.variant}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm font-black text-gray-900">
                        ৳{item.subtotal.toFixed(0)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Grid: Delivery Info & Financials */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Delivery Details */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-3">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#eb1c24]" />
                  <span>ডেলিভারি ও প্রাপকের তথ্য</span>
                </h4>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-gray-900 font-bold text-sm">
                    <User className="w-4 h-4 text-gray-400 shrink-0" />
                    <span>{customerName}</span>
                  </div>

                  {phone && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                      <a href={`tel:${phone}`} className="hover:text-[#eb1c24] font-medium">
                        {phone}
                      </a>
                    </div>
                  )}

                  <div className="flex items-start gap-2 text-gray-700 pt-1">
                    <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{address}</span>
                  </div>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-3">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-[#eb1c24]" />
                  <span>পেমেন্ট ও বিল বিবরণী</span>
                </h4>

                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span>পেমেন্ট মেথড:</span>
                    <span className="font-bold text-gray-900">{paymentMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>পণ্যের সাবটোটাল:</span>
                    <span className="font-semibold text-gray-900">৳{subtotal.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ডেলিভারি চার্জ:</span>
                    <span className="font-semibold text-gray-900">৳{shippingAmount.toFixed(0)}</span>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-gray-100 font-bold text-gray-900 text-sm">
                    <span>সর্বমোট মূল্য:</span>
                    <span className="text-lg font-black text-[#eb1c24]">
                      ৳{grandTotal.toFixed(0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* ─── Bottom Support Banner ─── */}
        <div className="p-6 rounded-3xl bg-gray-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
              <HelpCircle className="w-6 h-6 text-[#eb1c24]" />
            </div>
            <div>
              <h4 className="font-bold text-sm">অর্ডার সম্পর্কিত কোনো সাহায্য প্রয়োজন?</h4>
              <p className="text-xs text-gray-400 mt-0.5">
                আমাদের সাপোর্ট টিম ২৪/৭ আপনার সহায়তায় নিয়োজিত রয়েছে।
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link href="/contact-us">
              <Button className="bg-[#eb1c24] hover:bg-red-700 text-white text-xs font-bold rounded-xl h-10 px-5 shadow-sm">
                যোগাযোগ করুন
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading Order Tracker...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
