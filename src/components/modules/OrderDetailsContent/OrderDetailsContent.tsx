"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type {
  IOrder,
  LineTotals,
} from "@/types/order";
import {
  statusLabel,
  statusBadgeClass,
  trackingNumber,
  formatFullDateTime,
  displayCustomer,
  customerPhone,
  customerEmail,
  customerAddress,
  paymentMethodLabel,
  extractOrderItems,
  toOrderLines,
  orderTotal,
} from "@/utils/order";
import {
  Check,
  CheckCircle2,
  Clock,
  Truck,
  Package,
  XCircle,
  Copy,
  Printer,
  ShoppingBag,
  MapPin,
  Phone,
  Mail,
  User,
  CreditCard,
  Banknote,
  FileText,
  AlertTriangle,
} from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";
import Link from "next/link";

interface OrderDetailsContentProps {
  order: IOrder;
  onClose: () => void;
}

export function OrderDetailsContent({
  order,
  onClose,
}: OrderDetailsContentProps) {
  const items = useMemo(() => extractOrderItems(order), [order]);
  const [showAll, setShowAll] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const VISIBLE_COUNT = 4;
  const visibleItems = showAll ? items : items.slice(0, VISIBLE_COUNT);
  const hasMoreItems = items.length > VISIBLE_COUNT;

  const currentStatus = statusLabel(order);
  const tracking = trackingNumber(order);
  const customerName = displayCustomer(order);
  const phone = customerPhone(order);
  const email = customerEmail(order);
  const address = customerAddress(order);
  const paymentMethod = paymentMethodLabel(order);
  const grandTotal = orderTotal(order);

  const lines = toOrderLines(order.orderInfo);
  const firstLineTotals: LineTotals | undefined = lines[0]?.totalAmount;

  // Compute subtotal, shipping, discount, tax
  const subtotal = useMemo(() => {
    if (firstLineTotals?.subTotal) return firstLineTotals.subTotal;
    return items.reduce((sum, it) => sum + it.subtotal, 0);
  }, [firstLineTotals, items]);

  const shippingName = firstLineTotals?.shipping?.name || "Standard Delivery";
  const shippingAmount = useMemo(() => {
    if (firstLineTotals?.shipping?.type === "free") return 0;
    const diff = grandTotal - subtotal + (firstLineTotals?.discount || 0) - (firstLineTotals?.tax || 0);
    return diff > 0 ? diff : 0;
  }, [firstLineTotals, grandTotal, subtotal]);

  const discount = firstLineTotals?.discount || 0;
  const tax = firstLineTotals?.tax || 0;

  // Stepper status calculation
  const statusStep = useMemo(() => {
    const s = currentStatus.toLowerCase();
    if (s === "cancelled") return -1;
    if (s === "delivered" || s === "completed") return 4;
    if (s === "shipped" || s === "out for delivery" || s === "at local facility") return 3;
    if (s === "processing") return 2;
    return 1; // Pending
  }, [currentStatus]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    toast.success(`${label} copied to clipboard!`);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const steps = [
    { title: "Order Placed", desc: "Order received", icon: Package, step: 1 },
    { title: "Processing", desc: "Preparing for dispatch", icon: Clock, step: 2 },
    { title: "Shipped", desc: "On the way", icon: Truck, step: 3 },
    { title: "Delivered", desc: "Package delivered", icon: CheckCircle2, step: 4 },
  ];

  return (
    <div className="flex flex-col max-h-[85vh] bg-white rounded-2xl overflow-hidden">
      {/* ─── Header ─── */}
      <div className="px-6 py-4 border-b border-gray-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sticky top-0 z-10">
        <DialogHeader className="p-0 text-left">
          <div className="flex items-center gap-2 flex-wrap">
            <DialogTitle className="text-lg sm:text-xl font-black text-gray-900">
              Order #{order._id.slice(-8).toUpperCase()}
            </DialogTitle>
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 ${statusBadgeClass(
                currentStatus
              )}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              {currentStatus}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Placed on {formatFullDateTime(order.createdAt)}
          </p>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => copyToClipboard(order._id, "Order ID")}
            className="h-8 text-xs font-semibold gap-1.5 bg-white border-gray-200 text-gray-700 hover:bg-gray-50 rounded-lg"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copiedId ? "Copied" : "Copy ID"}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => window.open(`/invoice/${order._id}`, "_blank")}
            className="h-8 text-xs font-semibold gap-1.5 bg-black hover:bg-gray-800 text-white rounded-lg shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Invoice</span>
          </Button>
        </div>
      </div>

      {/* ─── Scrollable Body ─── */}
      <div className="px-6 py-5 overflow-y-auto space-y-6">
        {/* Tracking Bar Banner */}
        <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-gray-700">
            <span className="font-semibold text-gray-500">Tracking Number:</span>
            <span className="font-mono font-bold text-gray-900 bg-white px-2 py-0.5 rounded border border-gray-200">
              {tracking}
            </span>
          </div>
          <button
            type="button"
            onClick={() => copyToClipboard(tracking, "Tracking Number")}
            className="text-orange-600 font-bold hover:underline self-start sm:self-auto flex items-center gap-1"
          >
            <Copy className="w-3 h-3" />
            Copy Tracking
          </button>
        </div>

        {/* ─── Order Timeline Stepper ─── */}
        {statusStep === -1 ? (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-800">
            <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-rose-900">This order was cancelled</h4>
              <p className="text-xs text-rose-700 mt-0.5">
                If you have any queries regarding this cancellation or refund, please contact support.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
              Order Status Progress
            </h4>
            <div className="relative flex flex-col sm:flex-row justify-between gap-4">
              {/* Desktop Connecting Line */}
              <div className="hidden sm:block absolute top-5 left-8 right-8 h-0.5 bg-gray-200 -z-0">
                <div
                  className="h-full bg-emerald-600 transition-all duration-500"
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
                    className="flex sm:flex-col items-center gap-3 sm:gap-2 text-left sm:text-center relative z-1 flex-1"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 shrink-0 ${
                        isCompleted
                          ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                          : isCurrent
                          ? "bg-orange-500 text-white ring-4 ring-orange-100"
                          : "bg-gray-100 text-gray-400 border border-gray-200"
                      }`}
                    >
                      {isCompleted && statusStep > st.step ? (
                        <Check className="w-5 h-5 stroke-[2.5]" />
                      ) : (
                        <IconComponent className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div
                        className={`text-xs font-bold ${
                          isCompleted || isCurrent ? "text-gray-900" : "text-gray-400"
                        }`}
                      >
                        {st.title}
                      </div>
                      <div className="text-[11px] text-gray-500">{st.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ─── Ordered Items Section ─── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-orange-600" />
              <span>Items in this Order ({items.length})</span>
            </h4>
          </div>

          <div className="space-y-3">
            {visibleItems.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className="flex items-center gap-3 sm:gap-4 p-3 rounded-xl bg-gray-50/80 border border-gray-200/70 hover:bg-gray-50 transition-colors"
              >
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border border-gray-200 bg-white shrink-0">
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
                  <h5 className="font-bold text-xs sm:text-sm text-gray-900 line-clamp-1">
                    {item.name}
                  </h5>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500 font-medium">
                      ৳{item.price.toFixed(0)} × {item.quantity}
                    </span>
                    {item.variant && (
                      <span className="text-[10px] font-semibold bg-white border border-gray-200 text-gray-600 px-1.5 py-0.5 rounded">
                        {item.variant}
                      </span>
                    )}
                    {item.sku && (
                      <span className="text-[10px] text-gray-400 font-mono">
                        SKU: {item.sku}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs sm:text-sm font-black text-gray-900">
                    ৳{item.subtotal.toFixed(0)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {hasMoreItems && (
            <div className="mt-3 text-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAll(!showAll)}
                className="text-xs font-semibold h-8 rounded-lg"
              >
                {showAll ? "Show less" : `View all ${items.length} items`}
              </Button>
            </div>
          )}
        </div>

        {/* ─── Grid: Shipping Details & Payment Breakdown ─── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Customer & Shipping Card */}
          <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-xs space-y-3">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-600" />
              <span>Delivery & Recipient</span>
            </h4>

            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-gray-900 font-bold">
                <User className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span>{customerName}</span>
              </div>

              {phone && (
                <div className="flex items-center gap-2 text-gray-700">
                  <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <a href={`tel:${phone}`} className="hover:text-orange-600 font-medium">
                    {phone}
                  </a>
                </div>
              )}

              {email && (
                <div className="flex items-center gap-2 text-gray-700">
                  <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{email}</span>
                </div>
              )}

              <div className="flex items-start gap-2 text-gray-700 pt-1">
                <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{address}</span>
              </div>

              {order.orderNote && (
                <div className="mt-2 p-2.5 bg-amber-50/70 border border-amber-200/60 rounded-xl text-[11px] text-amber-900 flex items-start gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Note: </span>
                    <span>{order.orderNote}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Payment & Financial Summary Card */}
          <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-xs space-y-3">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-orange-600" />
              <span>Payment & Summary</span>
            </h4>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 border border-gray-200/80 text-xs">
              <div className="flex items-center gap-2">
                <Banknote className="w-4 h-4 text-emerald-600" />
                <div>
                  <div className="font-bold text-gray-900">{paymentMethod}</div>
                  <div className="text-[10px] text-gray-500">Payment Status: Unpaid (COD)</div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px] uppercase">
                Active
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-gray-600 pt-1">
              <div className="flex justify-between">
                <span>Items Subtotal:</span>
                <span className="font-semibold text-gray-900">৳{subtotal.toFixed(0)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping ({shippingName}):</span>
                <span className="font-semibold text-gray-900">৳{shippingAmount.toFixed(0)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount:</span>
                  <span className="font-bold">- ৳{discount.toFixed(0)}</span>
                </div>
              )}
              {tax > 0 && (
                <div className="flex justify-between">
                  <span>Tax / VAT:</span>
                  <span className="font-semibold text-gray-900">৳{tax.toFixed(0)}</span>
                </div>
              )}

              <div className="flex justify-between items-center pt-2.5 border-t border-gray-100 font-bold text-gray-900 text-sm">
                <span>Total Amount:</span>
                <span className="text-base font-black text-orange-600">
                  ৳{grandTotal.toFixed(0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Footer Action Bar ─── */}
      <div className="px-6 py-4 border-t border-gray-100 bg-slate-50/80 flex flex-col-reverse sm:flex-row gap-2.5 justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-100 h-10 font-semibold text-xs"
        >
          Close
        </Button>

        <Button
          type="button"
          onClick={() => {
            onClose();
            window.location.href = "/product-listing";
          }}
          className="rounded-xl bg-orange-600 hover:bg-orange-700 text-white h-10 font-bold text-xs gap-1.5 shadow-sm"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Shop More Products</span>
        </Button>

        <Button
          type="button"
          onClick={() => window.open(`/invoice/${order._id}`, "_blank")}
          className="rounded-xl bg-gray-900 hover:bg-black text-white h-10 font-bold text-xs gap-1.5 shadow-sm"
        >
          <Printer className="w-4 h-4" />
          <span>View / Print Invoice</span>
        </Button>
      </div>
    </div>
  );
}
