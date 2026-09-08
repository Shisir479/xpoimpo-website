/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Truck,
  Minus,
  Plus,
  Trash2,
  Copy,
  Tag,
  CheckCircle2,
  ArrowRight,
  Home,
  ChevronRight,
  User,
  Phone,
  MapPin,
  FileText,
  CreditCard,
  Banknote,
  Sparkles,
  ShoppingBag,
  Clock,
  AlertCircle,
  Check,
  X,
  Lock,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  selectCartItems,
  clearCart,
  removeFromCart,
  updateCartItemQuantity,
} from "@/redux/featured/cart/cartSlice";
import { useCreateOrderMutation } from "@/redux/featured/order/orderApi";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import { useGetAllCouponsQuery } from "@/redux/featured/coupons/couponApi";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import { TCoupon } from "@/redux/featured/coupons/couponSlice";
import toast from "react-hot-toast";
import {
  trackBeginCheckout,
  trackPurchase,
  trackRemoveFromCart,
} from "@/utils/gtm";

import { useSession } from "next-auth/react";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";

type Coupon = TCoupon;

const num = (v: unknown, d = 0): number => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : d;
};

const makeTracking = (): string => {
  const token =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `TRK-${token.toUpperCase()}`;
};

export default function CheckoutPage() {
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const cartItems = useAppSelector(selectCartItems);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const [createOrder] = useCreateOrderMutation();
  const { data: productsData } = useGetAllProductsQuery();
  const { data: couponsData } = useGetAllCouponsQuery();
  const { data: settingsData } = useGetSettingsQuery();

  const [promoCode, setPromoCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [createOrderLoading, setCreateOrderLoading] = useState(false);
  const [showThanksModal, setShowThanksModal] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [showAvailableCoupons, setShowAvailableCoupons] = useState(false);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    orderNote: "",
    country: "Bangladesh",
  });

  useEffect(() => {
    const u = session?.user || currentUser;
    if (u) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || u.name || "",
        email: prev.email || u.email || "",
      }));
    }
  }, [session, currentUser]);

  // ─── Financial Calculations ────────────────────────────────────────────────
  const subTotal = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.totalAmount, 0);
  }, [cartItems]);

  const deliveryCharge = (settingsData as any)?.deliveryCharge || 120;
  const freeDeliveryThreshold = (settingsData as any)?.freeDeliveryThreshold || 0;

  const shippingCharge = useMemo(() => {
    return freeDeliveryThreshold > 0 && subTotal >= freeDeliveryThreshold
      ? 0
      : deliveryCharge;
  }, [subTotal, deliveryCharge, freeDeliveryThreshold]);

  const calculateDiscount = () => {
    if (!appliedCoupon) return { discount: 0, shipping: 0 };

    if (appliedCoupon.type === "free-shipping") {
      return { discount: 0, shipping: 0 };
    } else if (appliedCoupon.type === "percentage") {
      return {
        discount: (subTotal * appliedCoupon.discountAmount) / 100,
        shipping: 0,
      };
    } else if (appliedCoupon.type === "fixed") {
      return { discount: appliedCoupon.discountAmount, shipping: 0 };
    }
    return { discount: 0, shipping: 0 };
  };

  const { discount } = calculateDiscount();
  const finalShippingCharge =
    appliedCoupon?.type === "free-shipping" ? 0 : shippingCharge;
  const finalTotal = Math.max(0, subTotal + finalShippingCharge - discount);

  // ─── Free Shipping Threshold Progress ──────────────────────────────────────
  const freeShippingProgress = useMemo(() => {
    if (freeDeliveryThreshold <= 0) return 100;
    return Math.min(100, Math.round((subTotal / freeDeliveryThreshold) * 100));
  }, [subTotal, freeDeliveryThreshold]);

  // ─── Track begin_checkout GTM ──────────────────────────────────────────────
  const hasTrackedCheckout = useRef(false);
  useEffect(() => {
    if (cartItems.length > 0 && productsData && !hasTrackedCheckout.current) {
      hasTrackedCheckout.current = true;
      trackBeginCheckout(
        cartItems.map((item, index) => {
          const product = productsData.find(
            (p: any) => p._id === item.productId
          );
          return {
            item_id: item.productId,
            item_name: item.productName,
            price: item.unitPrice,
            quantity: item.quantity,
            item_category:
              product?.brandAndCategories?.categories?.[0]?.name || "General",
            item_brand:
              typeof product?.brandAndCategories?.brand === "string"
                ? product.brandAndCategories.brand
                : product?.brandAndCategories?.brand?.name || "Unknown",
            item_variant:
              item.color && item.size
                ? `${item.color}/${item.size}`
                : item.color || item.size || "Default",
            affiliation: "Milkomart Online Store",
            coupon: appliedCoupon?.code,
            discount: appliedCoupon
              ? appliedCoupon.type === "percentage"
                ? (item.unitPrice * appliedCoupon.discountAmount) / 100
                : appliedCoupon.discountAmount / cartItems.length
              : 0,
            index: index,
            item_list_id: "checkout_cart",
            item_list_name: "Checkout Cart",
            location_id: "checkout_page",
          };
        }),
        finalTotal,
        {
          currency: "BDT",
          coupon: appliedCoupon?.code,
          payment_type: "cash_on_delivery",
          shipping: finalShippingCharge,
          tax: 0,
        }
      );
    }
  }, [cartItems, productsData, appliedCoupon, finalShippingCharge, finalTotal]);

  // ─── Form Handlers ─────────────────────────────────────────────────────────
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    if (formErrors[id]) {
      setFormErrors((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }
  };

  const handleQtyChange = (productId: string, dir: "inc" | "dec") => {
    const item = cartItems.find((i) => i.productId === productId);
    if (!item) return;

    if (dir === "inc" || item.quantity > 1) {
      const newQty = item.quantity + (dir === "inc" ? 1 : -1);
      dispatch(
        updateCartItemQuantity({
          productId,
          quantity: newQty,
          color: item.color,
          size: item.size,
        })
      );
    }
  };

  const handleRemoveItem = (productId: string) => {
    const item = cartItems.find((i) => i.productId === productId);
    if (item && productsData) {
      const product = productsData.find((p: any) => p._id === item.productId);
      trackRemoveFromCart({
        item_id: productId,
        item_name: item.productName,
        price: item.unitPrice,
        quantity: item.quantity,
        item_category:
          product?.brandAndCategories?.categories?.[0]?.name || "General",
        item_brand:
          typeof product?.brandAndCategories?.brand === "string"
            ? product.brandAndCategories.brand
            : product?.brandAndCategories?.brand?.name || "Unknown",
        item_variant:
          item.color && item.size
            ? `${item.color}/${item.size}`
            : item.color || item.size || "Default",
        affiliation: "Milkomart Online Store",
        coupon: appliedCoupon?.code,
        discount: appliedCoupon
          ? appliedCoupon.type === "percentage"
            ? (item.unitPrice * appliedCoupon.discountAmount) / 100
            : appliedCoupon.discountAmount / cartItems.length
          : 0,
        item_list_id: "checkout_cart",
        item_list_name: "Checkout Cart",
        location_id: "checkout_page",
      });
    }
    dispatch(
      removeFromCart({
        productId,
        color: item?.color,
        size: item?.size,
      })
    );
    toast.success("পণ্যটি কার্ট থেকে সরানো হয়েছে");
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.fullName.trim()) errors.fullName = "আপনার নাম লিখুন";
    if (!formData.address.trim()) errors.address = "সম্পূর্ণ ডেলিভারি ঠিকানা দিন";

    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        errors.email = "সঠিক ইমেইল এড্রেস লিখুন";
      }
    }

    if (!formData.phone.trim()) {
      errors.phone = "ফোন নম্বর দিন";
    } else {
      const phone = formData.phone.trim();
      const phoneRegex11 = /^\d{11}$/;
      const phoneRegex14 = /^\+880\d{10}$/;

      if (!phoneRegex11.test(phone) && !phoneRegex14.test(phone)) {
        errors.phone =
          "সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ─── Coupon Operations ─────────────────────────────────────────────────────
  const applyPromoCode = (codeToApply?: string) => {
    const targetCode = (codeToApply || promoCode).trim();
    if (!targetCode) {
      toast.error("অনুগ্রহ করে একটি কুপন কোড লিখুন");
      return;
    }

    const coupon = couponsData?.find(
      (c: Coupon) =>
        c.code.toLowerCase() === targetCode.toLowerCase() && c.isApproved
    );

    if (!coupon) {
      toast.error("অবৈধ বা মেয়াদোত্তীর্ণ কুপন কোড");
      return;
    }

    if (subTotal < coupon.minimumPurchaseAmount) {
      toast.error(`সর্বনিম্ন ক্রয়ের পরিমাণ ৳${coupon.minimumPurchaseAmount}`);
      return;
    }

    setAppliedCoupon(coupon);
    setPromoCode(coupon.code);
    toast.success(`কুপন "${coupon.code}" সফলভাবে যুক্ত হয়েছে!`);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setPromoCode("");
    toast.success("কুপন সরানো হয়েছে");
  };

  const copyAndApplyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    applyPromoCode(code);
  };

  // ─── Build Order Payload ───────────────────────────────────────────────────
  const buildOrderPayload = () => {
    const orderItems = cartItems
      .map((it) => {
        const pidStr = it.productId;
        if (!pidStr) return null;

        const itemSubTotal = it.totalAmount;
        const tax = 0;
        const itemDiscount = 0;
        const itemTotal = itemSubTotal + tax - itemDiscount;

        return {
          user: 1,
          productInfo: pidStr,
          isCancelled: false,
          quantity: num(it.quantity, 1),
          selectedPrice: it.unitPrice,
          totalAmount: {
            subTotal: itemSubTotal,
            tax,
            shipping: { name: "Standard Shipping", type: "amount" as const },
            discount: itemDiscount,
            total: itemTotal,
          },
          commission: {
            isAddedToBalance: false,
            type: "percentage" as const,
            value: 5,
            amount: itemTotal * 0.05,
          },
          products: [
            {
              product: pidStr,
              shop: "111111111111111111111111",
              name: it.productName,
              sku: "",
              price: it.unitPrice,
              salePrice: it.unitPrice,
              retailPrice: it.unitPrice,
              wholeSalePrice: it.unitPrice,
              quantity: num(it.quantity, 1),
              variant:
                (it.color ? `Color: ${it.color} ` : "") +
                (it.size ? `Size: ${it.size}` : ""),
              subtotal: itemTotal,
            },
          ],
        };
      })
      .filter((item) => !!item);

    if (orderItems.length === 0) {
      toast.error("কার্টে কোনো বৈধ পণ্য নেই");
      return null;
    }

    const totalQuantity = orderItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );
    let grandTotal = orderItems.reduce(
      (sum, item) => sum + item.totalAmount.total,
      0
    );

    grandTotal += finalShippingCharge;

    if (appliedCoupon) {
      if (appliedCoupon.type === "percentage") {
        const discountAmount = (subTotal * appliedCoupon.discountAmount) / 100;
        grandTotal -= discountAmount;
      } else if (appliedCoupon.type === "fixed") {
        grandTotal -= appliedCoupon.discountAmount;
      }
    }

    const nameParts = formData.fullName.trim().split(" ");
    const firstName = nameParts[0] || formData.fullName.trim();
    const lastName = nameParts.slice(1).join(" ") || firstName;
    const effectiveUserId =
      (session?.user as any)?._id ||
      (session?.user as any)?.id ||
      currentUser?._id ||
      currentUser?.id ||
      "507f1f77bcf86cd799439011";

    return {
      orderBy: effectiveUserId,
      userRole: "customer" as const,
      status: "pending" as const,
      isCancelled: false,
      totalQuantity,
      orderInfo: orderItems,
      customerInfo: {
        firstName,
        lastName,
        email: formData.email || session?.user?.email || currentUser?.email || undefined,
        phone: formData.phone,
        address: formData.address,
        country: formData.country,
      },
      paymentInfo: "cash-on",
      totalAmount: Math.max(0, grandTotal),
      orderNote: formData.orderNote || undefined,
    };
  };

  // ─── Handle Place Order ────────────────────────────────────────────────────
  const handlePlaceOrder = async () => {
    if (!validateForm()) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 600);
      toast.error("অনুগ্রহ করে প্রয়োজনীয় তথ্যগুলো পূরণ করুন");
      return;
    }

    if (cartItems.length === 0) {
      toast.error("আপনার কার্ট খালি। পণ্য যোগ করুন।");
      return;
    }

    const finalOrder = buildOrderPayload();
    if (!finalOrder) return;

    try {
      setCreateOrderLoading(true);
      const response = await createOrder(finalOrder as any).unwrap();

      trackPurchase({
        transaction_id: (response as any)?._id || makeTracking(),
        value: finalTotal,
        currency: "BDT",
        tax: 0,
        shipping: finalShippingCharge,
        items: cartItems.map((item) => ({
          item_id: item.productId,
          item_name: item.productName,
          price: item.unitPrice,
          quantity: item.quantity,
        })),
      });

      dispatch(clearCart());
      setAppliedCoupon(null);
      setPromoCode("");
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        orderNote: "",
        country: "Bangladesh",
      });
      setCreatedOrderId((response as any)?._id || null);
      setShowThanksModal(true);
      toast.success("আপনার অর্ডারটি সফলভাবে সম্পন্ন হয়েছে!");
    } catch (error) {
      toast.error(
        (error as any)?.data?.message ||
          "অর্ডার সম্পন্ন করা সম্ভব হয়নি। আবার চেষ্টা করুন।"
      );
    } finally {
      setCreateOrderLoading(false);
    }
  };

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════════
          ORDER CONFIRMATION / THANKS MODAL
      ═══════════════════════════════════════════════════════════════ */}
      {showThanksModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md text-center shadow-2xl border border-gray-100">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 ring-8 ring-emerald-50">
              <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
            </div>

            <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
              Order Placed Successfully!
            </span>

            <h2 className="text-2xl font-black text-gray-900">
              অর্ডারটি সফল হয়েছে!
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
              আপনার অর্ডারের জন্য ধন্যবাদ। আমাদের প্রতিনিধি শীঘ্রই পণ্যটি ডেলিভারির জন্য প্রস্তুত করবেন।
            </p>

            {createdOrderId && (
              <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-200/80 text-xs text-gray-700 font-mono">
                Order Tracking ID: <span className="font-bold text-gray-900">{createdOrderId}</span>
              </div>
            )}

            <div className="flex flex-col gap-2.5 mt-6">
              {createdOrderId && (
                <Button
                  onClick={() => {
                    window.open(`/invoice/${createdOrderId}`, "_blank");
                  }}
                  className="bg-gray-900 hover:bg-black text-white h-11 rounded-xl font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  <span>ডাউনলোড ইনভয়েস (Download Invoice)</span>
                </Button>
              )}

              <Button
                onClick={() => {
                  setShowThanksModal(false);
                  router.push("/product-listing");
                }}
                className="bg-[#eb1c24] hover:bg-red-700 text-white h-11 rounded-xl font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>আরও কেনাকাটা করুন</span>
              </Button>

              <Button
                onClick={() => setShowThanksModal(false)}
                variant="outline"
                className="border-gray-200 text-gray-600 hover:bg-gray-50 h-10 rounded-xl text-xs font-semibold"
              >
                বন্ধ করুন
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="min-h-screen bg-slate-50/70 text-gray-900 pb-20 font-sans">
        {/* ═══════════════════════════════════════════════════════════════
            BREADCRUMB
        ═══════════════════════════════════════════════════════════════ */}
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <nav className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 font-medium">
              <Link
                href="/"
                className="flex items-center gap-1.5 hover:text-[#eb1c24] transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              <Link
                href="/product-listing"
                className="hover:text-[#eb1c24] transition-colors"
              >
                Cart
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-gray-900 font-semibold">
                Checkout & Confirmation
              </span>
            </nav>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            PROGRESS STEP BAR HEADER
        ═══════════════════════════════════════════════════════════════ */}
        <div className="bg-white border-b border-gray-100 py-6 sm:py-8 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
                  FAST & SECURE CHECKOUT
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-gray-950 mt-0.5">
                  অর্ডার সম্পন্ন করুন (Checkout)
                </h1>
              </div>

              {/* Steps pills */}
              <div className="flex items-center gap-2 text-xs font-bold">
                <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200/80">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>1. কার্ট</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
                <div className="flex items-center gap-1.5 text-white bg-[#eb1c24] px-3.5 py-1.5 rounded-full shadow-xs">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>2. ঠিকানা ও তথ্য</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
                <div className="flex items-center gap-1.5 text-gray-400 bg-gray-100 px-3 py-1.5 rounded-full">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>3. ডেলিভারি ও পে</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            MAIN CHECKOUT GRID
        ═══════════════════════════════════════════════════════════════ */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* ─────────────────────────────────────────────────────────
                  LEFT COLUMN: SHIPPING FORM, DELIVERY & PAYMENT METHOD
              ───────────────────────────────────────────────────────── */}
              <div className="lg:col-span-7 xl:col-span-8 space-y-6">
                {/* 1. Delivery Information Card */}
                <div className="bg-white rounded-3xl p-5 sm:p-7 border border-gray-200/90 shadow-sm space-y-5">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-red-50 text-[#eb1c24] flex items-center justify-center font-bold">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-gray-900">
                          ১. ডেলিভারির তথ্য (Shipping Address)
                        </h2>
                        <p className="text-xs text-gray-500">
                          আপনার নাম, সঠিক মোবাইল নম্বর ও সম্পূর্ণ ঠিকানা প্রদান করুন
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Name and Email Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Full Name */}
                      <div>
                        <Label
                          htmlFor="fullName"
                          className="text-xs font-bold text-gray-800 flex items-center gap-1.5 mb-1.5"
                        >
                          <User className="w-3.5 h-3.5 text-gray-400" />
                          <span>আপনার নাম (Full Name) *</span>
                        </Label>
                        <Input
                          required
                          id="fullName"
                          placeholder="যেমন: মোঃ সাকিব হোসেন"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          className={`rounded-xl text-xs sm:text-sm h-11 bg-slate-50/50 ${
                            formErrors.fullName
                              ? "border-red-500 ring-2 ring-red-100"
                              : "border-gray-200 focus-visible:ring-[#eb1c24]"
                          }`}
                        />
                        {formErrors.fullName && (
                          <p className="mt-1 text-xs font-semibold text-red-500 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {formErrors.fullName}
                          </p>
                        )}
                      </div>

                      {/* Email Address */}
                      <div>
                        <Label
                          htmlFor="email"
                          className="text-xs font-bold text-gray-800 flex items-center justify-between gap-1.5 mb-1.5"
                        >
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-gray-400" />
                            <span>ইমেইল এড্রেস (Email Address)</span>
                          </div>
                          {session?.user || currentUser ? (
                            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold border border-emerald-200">
                              Logged in
                            </span>
                          ) : (
                            <span className="text-[10px] text-gray-400 font-normal">
                              Guest
                            </span>
                          )}
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="যেমন: yourname@gmail.com"
                          value={formData.email}
                          onChange={handleInputChange}
                          className={`rounded-xl text-xs sm:text-sm h-11 bg-slate-50/50 ${
                            formErrors.email
                              ? "border-red-500 ring-2 ring-red-100"
                              : "border-gray-200 focus-visible:ring-[#eb1c24]"
                          }`}
                        />
                        {formErrors.email && (
                          <p className="mt-1 text-xs font-semibold text-red-500 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {formErrors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Phone Number */}
                    <div>
                      <Label
                        htmlFor="phone"
                        className="text-xs font-bold text-gray-800 flex items-center gap-1.5 mb-1.5"
                      >
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        <span>মোবাইল নম্বর (Phone Number) *</span>
                      </Label>
                      <Input
                        required
                        id="phone"
                        type="tel"
                        placeholder="যেমন: 017XXXXXXXX"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={`rounded-xl text-xs sm:text-sm h-11 bg-slate-50/50 ${
                          formErrors.phone
                            ? "border-red-500 ring-2 ring-red-100"
                            : "border-gray-200 focus-visible:ring-[#eb1c24]"
                        }`}
                      />
                      {formErrors.phone && (
                        <p className="mt-1 text-xs font-semibold text-red-500 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {formErrors.phone}
                        </p>
                      )}
                    </div>

                    {/* Address */}
                    <div>
                      <Label
                        htmlFor="address"
                        className="text-xs font-bold text-gray-800 flex items-center gap-1.5 mb-1.5"
                      >
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        <span>সম্পূর্ণ ঠিকানা (Full Delivery Address) *</span>
                      </Label>
                      <Input
                        required
                        id="address"
                        placeholder="বাড়ি নং, রোড নং, এলাকা, থানা ও জেলা লিখুন"
                        value={formData.address}
                        onChange={handleInputChange}
                        className={`rounded-xl text-xs sm:text-sm h-11 bg-slate-50/50 ${
                          formErrors.address
                            ? "border-red-500 ring-2 ring-red-100"
                            : "border-gray-200 focus-visible:ring-[#eb1c24]"
                        }`}
                      />
                      {formErrors.address && (
                        <p className="mt-1 text-xs font-semibold text-red-500 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {formErrors.address}
                        </p>
                      )}
                    </div>

                    {/* Order Note (Optional) */}
                    <div>
                      <Label
                        htmlFor="orderNote"
                        className="text-xs font-bold text-gray-800 flex items-center gap-1.5 mb-1.5"
                      >
                        <FileText className="w-3.5 h-3.5 text-gray-400" />
                        <span>বিশেষ নির্দেশনা / ডেলিভারি নোট (Optional)</span>
                      </Label>
                      <Input
                        id="orderNote"
                        placeholder="যেমন: পৌঁছানোর আগে ফোন দিন বা কম চিনি যুক্ত করুন"
                        value={formData.orderNote}
                        onChange={handleInputChange}
                        className="rounded-xl text-xs sm:text-sm h-11 bg-slate-50/50 border-gray-200 focus-visible:ring-[#eb1c24]"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Payment Method Card */}
                <div className="bg-white rounded-3xl p-5 sm:p-7 border border-gray-200/90 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                        <Banknote className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-gray-900">
                          ২. পেমেন্ট পদ্ধতি (Payment Method)
                        </h2>
                        <p className="text-xs text-gray-500">
                          পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন (Cash on Delivery)
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Cash on Delivery Selection Box */}
                  <div className="p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50/30 flex items-start gap-4">
                    <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-gray-900">
                          ক্যাশ অন ডেলিভারি (Cash on Delivery)
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                          Recommended
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        পণ্য হাতে পেয়ে চেক করে ডেলিভারি ম্যানের কাছে টাকা পরিশোধ করতে পারবেন। কোনো অগ্রিম পেমেন্টের প্রয়োজন নেই।
                      </p>
                    </div>
                  </div>

                  {/* Security SSL Guarantee */}
                  <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-xl border border-gray-200/70">
                    <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      256-Bit SSL এনক্রিপশনের মাধ্যমে আপনার সকল তথ্য সম্পূর্ণ সুরক্ষিত।
                    </span>
                  </div>
                </div>
              </div>

              {/* ─────────────────────────────────────────────────────────
                  RIGHT COLUMN: CART SUMMARY, COUPONS, FINANCIALS & ORDER BUTTON
              ───────────────────────────────────────────────────────── */}
              <div className="lg:col-span-5 xl:col-span-4 space-y-6 lg:sticky lg:top-6">
                <div className="bg-white rounded-3xl p-5 sm:p-7 border border-gray-200/90 shadow-xl space-y-5">
                  {/* Cart Items Summary Header */}
                  <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5 text-[#eb1c24]" />
                      <h3 className="text-base font-bold text-gray-900">
                        অর্ডারের পণ্যসমূহ
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-red-50 text-[#eb1c24] text-xs font-bold">
                      {cartItems.length} টি আইটেম
                    </span>
                  </div>

                  {/* Cart Items List */}
                  {cartItems.length > 0 ? (
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                      {cartItems.map((item) => (
                        <div
                          key={item.productId}
                          className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-gray-50/80 border border-gray-200/70 group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-14 h-14 rounded-xl bg-white border border-gray-200 relative overflow-hidden shrink-0">
                              <Image
                                src={item.productImage || "/default_product.jpg"}
                                alt={item.productName}
                                fill
                                className="object-cover"
                                sizes="60px"
                                unoptimized
                              />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                                {item.productName}
                              </h4>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                ৳{item.unitPrice} × {item.quantity}
                              </p>
                              {(item.color || item.size) && (
                                <span className="inline-block text-[10px] font-semibold text-gray-500 bg-white px-1.5 py-0.5 rounded border border-gray-200 mt-0.5">
                                  {item.color} {item.size}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <span className="text-xs sm:text-sm font-bold text-gray-900">
                              ৳{item.totalAmount}
                            </span>
                            <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleQtyChange(item.productId, "dec")
                                }
                                disabled={item.quantity <= 1}
                                className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-30 transition-colors"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold w-5 text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleQtyChange(item.productId, "inc")
                                }
                                className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.productId)}
                                className="w-6 h-6 rounded flex items-center justify-center text-red-500 hover:bg-red-50 ml-1 transition-colors"
                                title="Remove"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-xs text-gray-500 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                      কার্টে কোনো পণ্য নেই।{" "}
                      <Link
                        href="/product-listing"
                        className="text-[#eb1c24] font-bold hover:underline"
                      >
                        পণ্য যোগ করুন
                      </Link>
                    </div>
                  )}

                  {/* Free Delivery Progress Notice */}
                  {freeDeliveryThreshold > 0 && (
                    <div className="p-3.5 rounded-2xl bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="flex items-center gap-1 text-gray-900">
                          <Truck className="w-3.5 h-3.5 text-[#eb1c24]" />
                          {subTotal >= freeDeliveryThreshold
                            ? "🎉 আপনি ফ্রি ডেলিভারি পাচ্ছেন!"
                            : `৳${freeDeliveryThreshold} অর্ডারে ফ্রি ডেলিভারি`}
                        </span>
                        <span className="text-[#eb1c24]">
                          {freeShippingProgress}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-200/80 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#eb1c24] rounded-full transition-all duration-500"
                          style={{ width: `${freeShippingProgress}%` }}
                        />
                      </div>
                      {subTotal < freeDeliveryThreshold && (
                        <p className="text-[11px] text-gray-600">
                          আর মাত্র{" "}
                          <strong className="text-[#eb1c24]">
                            ৳{(freeDeliveryThreshold - subTotal).toFixed(0)}
                          </strong>{" "}
                          এর পণ্য কিনলেই পাচ্ছেন ফ্রি ডেলিভারি!
                        </p>
                      )}
                    </div>
                  )}

                  {/* Coupon Promo Code Box */}
                  <div className="border-t border-gray-100 pt-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-900">
                      <span className="flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-[#eb1c24]" />
                        কুপন বা ডিসকাউন্ট কোড
                      </span>
                      {couponsData && couponsData.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowAvailableCoupons(!showAvailableCoupons)
                          }
                          className="text-[#eb1c24] hover:underline text-[11px]"
                        >
                          {showAvailableCoupons
                            ? "Hide Coupons"
                            : "Available Coupons"}
                        </button>
                      )}
                    </div>

                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-2xl">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-emerald-800 text-xs">
                              {appliedCoupon.code}
                            </span>
                            <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full font-bold">
                              Applied
                            </span>
                          </div>
                          <p className="text-[11px] text-emerald-700 mt-0.5">
                            {appliedCoupon.description || "Coupon discount applied"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="p-1 hover:bg-emerald-100 rounded-lg text-emerald-800 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          placeholder="কুপন কোড লিখুন"
                          value={promoCode}
                          onChange={(e) =>
                            setPromoCode(e.target.value.toUpperCase())
                          }
                          className="rounded-xl text-xs h-10 uppercase font-mono bg-slate-50 border-gray-200"
                        />
                        <Button
                          type="button"
                          onClick={() => applyPromoCode()}
                          className="bg-gray-900 hover:bg-black text-white font-bold text-xs h-10 px-4 rounded-xl shrink-0"
                        >
                          Apply
                        </Button>
                      </div>
                    )}

                    {/* Available Coupons Dropdown */}
                    {showAvailableCoupons && couponsData && couponsData.length > 0 && (
                      <div className="space-y-2 p-3 bg-gray-50 rounded-2xl border border-gray-200 max-h-40 overflow-y-auto text-xs">
                        {couponsData
                          .filter((c: Coupon) => c.isApproved)
                          .map((c: Coupon) => (
                            <div
                              key={c._id}
                              className="p-2 bg-white rounded-xl border border-gray-200 flex items-center justify-between gap-2"
                            >
                              <div>
                                <span className="font-mono font-bold text-[#eb1c24]">
                                  {c.code}
                                </span>
                                <p className="text-[11px] text-gray-500">
                                  {c.type === "percentage"
                                    ? `${c.discountAmount}% ছাড়`
                                    : `৳${c.discountAmount} ছাড়`}{" "}
                                  (Min: ৳{c.minimumPurchaseAmount})
                                </p>
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => copyAndApplyCoupon(c.code)}
                                className="h-7 text-[11px] bg-red-50 hover:bg-red-100 text-[#eb1c24] border border-red-200 font-bold px-2.5 rounded-lg"
                              >
                                Apply
                              </Button>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* Price Calculation Summary */}
                  <div className="border-t border-gray-100 pt-4 space-y-2.5 text-xs sm:text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>সাবটোটাল (Subtotal):</span>
                      <span className="font-bold text-gray-900">
                        ৳{subTotal.toFixed(2)}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-600">
                      <span>ডেলিভারি চার্জ (Delivery Charge):</span>
                      <span
                        className={
                          finalShippingCharge === 0
                            ? "font-bold text-emerald-600"
                            : "font-bold text-gray-900"
                        }
                      >
                        {finalShippingCharge === 0
                          ? "FREE"
                          : `৳${finalShippingCharge.toFixed(2)}`}
                      </span>
                    </div>

                    {appliedCoupon && (
                      <div className="flex justify-between text-emerald-600 font-bold">
                        <span>কুপন ছাড় (Discount):</span>
                        <span>-৳{discount.toFixed(2)}</span>
                      </div>
                    )}

                    <div className="border-t border-gray-200/80 pt-3 flex justify-between items-baseline">
                      <div>
                        <span className="text-base font-black text-gray-950">
                          সর্বমোট (Grand Total):
                        </span>
                        <p className="text-[10px] text-gray-400">
                          ভ্যাট ও ট্যাক্স সহ
                        </p>
                      </div>
                      <span className="text-xl sm:text-2xl font-black text-[#eb1c24]">
                        ৳{finalTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Main Confirm Order Button */}
                  <div className="pt-2">
                    <Button
                      type="button"
                      onClick={handlePlaceOrder}
                      disabled={createOrderLoading || cartItems.length === 0}
                      className={`w-full bg-[#eb1c24] hover:bg-red-700 text-white font-black text-sm sm:text-base py-4 h-13 rounded-2xl shadow-xl shadow-red-500/20 transition-all flex items-center justify-center gap-2 ${
                        isShaking ? "animate-shake" : ""
                      }`}
                    >
                      {createOrderLoading ? (
                        <span>অর্ডার প্রসেস হচ্ছে...</span>
                      ) : (
                        <>
                          <span>অর্ডার কনফার্ম করুন</span>
                          <ArrowRight className="w-4 h-4 stroke-[3]" />
                        </>
                      )}
                    </Button>
                    <p className="text-[11px] text-gray-500 text-center mt-2.5">
                      🔒 নিরাপদ ক্যাশ অন ডেলিভারি এবং দ্রুততম ডেলিভারি
                    </p>
                  </div>
                </div>

                {/* Trust Guarantee Box */}
                <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-xs flex items-center justify-around text-center text-[11px] text-gray-600 font-medium">
                  <div className="flex flex-col items-center gap-1">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <span>১০০% আসল পণ্য</span>
                  </div>
                  <div className="h-6 w-px bg-gray-200" />
                  <div className="flex flex-col items-center gap-1">
                    <Truck className="w-5 h-5 text-blue-600" />
                    <span>দ্রুততম ডেলিভারি</span>
                  </div>
                  <div className="h-6 w-px bg-gray-200" />
                  <div className="flex flex-col items-center gap-1">
                    <Clock className="w-5 h-5 text-amber-600" />
                    <span>৭ দিনে রিটার্ন</span>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </main>
      </div>

      <style jsx>{`
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          10%,
          30%,
          50%,
          70%,
          90% {
            transform: translateX(-4px);
          }
          20%,
          40%,
          60%,
          80% {
            transform: translateX(4px);
          }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </>
  );
}