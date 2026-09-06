/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { selectCartItems } from "@/redux/featured/cart/cartSlice";
import {
  clearCart,
  removeFromCart,
  updateCartItemQuantity,
} from "@/redux/featured/cart/cartSlice";
import { useCreateOrderMutation } from "@/redux/featured/order/orderApi";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import { useGetAllCouponsQuery } from "@/redux/featured/coupons/couponApi";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Shield,
  Truck,
  Minus,
  Plus,
  X,
  Copy,
  Tag,
  CheckCircle,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { trackBeginCheckout, trackPurchase, trackRemoveFromCart } from "@/utils/gtm";

// Local types
type OrderStatus = "pending" | "processing" | "completed" | "cancelled";

interface ShippingInfo {
  name: string;
  type: "amount" | "percentage";
}

interface ProductInOrder {
  product: string;
  shop: string;
  name: string;
  sku: string;
  price: number;
  salePrice: number;
  retailPrice: number;
  wholeSalePrice: number;
  quantity: number;
  variant?: string;
  subtotal: number;
}

interface OrderItemTotalAmount {
  subTotal: number;
  tax: number;
  shipping: ShippingInfo;
  discount: number;
  total: number;
}

interface Commission {
  isAddedToBalance: boolean;
  type: "percentage" | "fixed";
  value: number;
  amount: number;
}

interface OrderItem {
  user: number;
  productInfo: string;
  isCancelled: boolean;
  quantity: number;
  selectedPrice: number;
  products: ProductInOrder[];
  totalAmount: OrderItemTotalAmount;
  commission: Commission;
}

interface CustomerInfo {
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  address: string;
  city?: string;
  postalCode?: string;
  country: string;
}

interface PaymentInfo {
  cardNumber?: string;
  expireDate?: string;
  cvc?: string;
  nameOnCard?: string;
}

interface CreateOrderInput {
  orderBy: string;
  userRole: "customer";
  status: OrderStatus;
  isCancelled: boolean;
  totalQuantity: number;
  orderInfo: OrderItem[];
  customerInfo: CustomerInfo;
  paymentInfo: PaymentInfo | string;
  totalAmount: number;
  orderNote?: string;
}

import { CartItem } from "@/redux/featured/cart/cartSlice";
import { TCoupon } from "@/redux/featured/coupons/couponSlice";

type Coupon = TCoupon;

// -------------------- small helpers (type-safe) --------------------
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

type ProductLite = {
  _id: string;
  shopId: string;
  featuredImg?: string;
  description?: { name?: string };
  productInfo?: { price?: number; salePrice?: number };
};

export default function CheckoutPage() {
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

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "Bangladesh",
  });

  const subTotal = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.totalAmount, 0);
  }, [cartItems]);

  const deliveryCharge = (settingsData as any)?.deliveryCharge || 150;
  const freeDeliveryThreshold = (settingsData as any)?.freeDeliveryThreshold || 0;

  const shippingCharge = useMemo(() => {
    return freeDeliveryThreshold > 0 && subTotal >= freeDeliveryThreshold ? 0 : deliveryCharge;
  }, [subTotal, deliveryCharge, freeDeliveryThreshold]);

  const calculateDiscount = () => {
    if (!appliedCoupon) return { discount: 0, shipping: 0 };

    if (appliedCoupon.type === "free-shipping") {
      return { discount: 0, shipping: 0 }; // Free shipping
    } else if (appliedCoupon.type === "percentage") {
      return { discount: (subTotal * appliedCoupon.discountAmount) / 100, shipping: 0 };
    } else if (appliedCoupon.type === "fixed") {
      return { discount: appliedCoupon.discountAmount, shipping: 0 };
    }
    return { discount: 0, shipping: 0 };
  };

  const { discount } = calculateDiscount();
  const finalShippingCharge = appliedCoupon?.type === "free-shipping" ? 0 : shippingCharge;
  const finalTotal = subTotal + finalShippingCharge - discount;

  // Track begin_checkout when page loads
  const hasTrackedCheckout = useRef(false);

  useEffect(() => {
    if (cartItems.length > 0 && productsData && !hasTrackedCheckout.current) {
      hasTrackedCheckout.current = true;
      trackBeginCheckout(
        cartItems.map((item, index) => {
          // Find product details for enhanced data
          const product = productsData.find((p: any) => p._id === item.productId);

          return {
            item_id: item.productId,
            item_name: item.productName,
            price: item.unitPrice,
            quantity: item.quantity,
            item_category: product?.brandAndCategories?.categories?.[0]?.name || 'General',
            item_brand: typeof product?.brandAndCategories?.brand === 'string'
              ? product.brandAndCategories.brand
              : product?.brandAndCategories?.brand?.name || 'Unknown',
            item_variant: item.color && item.size ? `${item.color}/${item.size}` : (item.color || item.size || 'Default'),
            affiliation: 'Milkomart Online Store',
            coupon: appliedCoupon?.code,
            discount: appliedCoupon ? (appliedCoupon.type === 'percentage'
              ? (item.unitPrice * appliedCoupon.discountAmount) / 100
              : appliedCoupon.discountAmount / cartItems.length) : 0,
            index: index,
            item_list_id: 'checkout_cart',
            item_list_name: 'Checkout Cart',
            location_id: 'checkout_page',
          };
        }),
        finalTotal,
        {
          currency: 'BDT',
          coupon: appliedCoupon?.code,
          payment_type: 'cash_on_delivery',
          shipping: finalShippingCharge,
          tax: 0,
        }
      );
    }
  }, [cartItems, productsData, appliedCoupon, finalShippingCharge, finalTotal]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      dispatch(updateCartItemQuantity({ 
        productId, 
        quantity: newQty,
        color: item.color,
        size: item.size
      }));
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
        item_category: product?.brandAndCategories?.categories?.[0]?.name || 'General',
        item_brand: typeof product?.brandAndCategories?.brand === 'string'
          ? product.brandAndCategories.brand
          : product?.brandAndCategories?.brand?.name || 'Unknown',
        item_variant: item.color && item.size ? `${item.color}/${item.size}` : (item.color || item.size || 'Default'),
        affiliation: 'Milkomart Online Store',
        coupon: appliedCoupon?.code,
        discount: appliedCoupon ? (appliedCoupon.type === 'percentage'
          ? (item.unitPrice * appliedCoupon.discountAmount) / 100
          : appliedCoupon.discountAmount / cartItems.length) : 0,
        item_list_id: 'checkout_cart',
        item_list_name: 'Checkout Cart',
        location_id: 'checkout_page',
      });
    }
    dispatch(removeFromCart({
      productId,
      color: item?.color,
      size: item?.size
    }));
    toast.success("Item removed from cart");
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.fullName.trim()) errors.fullName = "নাম আবশ্যক";
    if (!formData.address.trim()) errors.address = "ঠিকানা আবশ্যক";

    // Phone validation
    if (!formData.phone.trim()) {
      errors.phone = "ফোন নম্বর আবশ্যক";
    } else {
      const phone = formData.phone.trim();
      const phoneRegex11 = /^\d{11}$/; // 11 digits
      const phoneRegex14 = /^\+880\d{10}$/; // +880 followed by 10 digits

      if (!phoneRegex11.test(phone) && !phoneRegex14.test(phone)) {
        errors.phone = "ফোন নম্বর ১১ সংখ্যার হতে হবে অথবা +৮৮০১XXXXXXXXX ফরম্যাটে হতে হবে";
      }
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "সঠিক ইমেইল দিন";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const applyPromoCode = () => {
    if (!promoCode.trim()) {
      toast.error("Please enter a promo code.");
      return;
    }

    const coupon = couponsData?.find(
      (c: Coupon) => c.code.toLowerCase() === promoCode.toLowerCase() && c.isApproved
    );

    if (!coupon) {
      toast.error("Invalid or expired promo code.");
      return;
    }

    if (subTotal < coupon.minimumPurchaseAmount) {
      toast.error(`Minimum purchase amount is ৳${coupon.minimumPurchaseAmount}`);
      return;
    }

    setAppliedCoupon(coupon);
    toast.success(`Coupon "${coupon.code}" applied successfully!`);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setPromoCode("");
    toast.success("Coupon removed");
  };

  const copyCouponCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setPromoCode(code);
    toast.success("Coupon code copied!");
  };

  const clearCarts = () => {
    dispatch(clearCart());
  };

  const buildOrderPayload = (): CreateOrderInput | null => {
    const orderItems = cartItems
      .map((it) => {
        const pidStr = it.productId;
        if (!pidStr) return null;

        const itemSubTotal = it.totalAmount;
        const tax = 0;
        const discount = 0;
        const itemTotal = itemSubTotal + tax - discount;

        const orderItem = {
          user: 1,
          productInfo: pidStr,
          isCancelled: false,
          quantity: num(it.quantity, 1),
          selectedPrice: it.unitPrice,
          totalAmount: {
            subTotal: itemSubTotal,
            tax,
            shipping: { name: "Standard Shipping", type: "amount" as const },
            discount,
            total: itemTotal
          },
          commission: {
            isAddedToBalance: false,
            type: "percentage" as const,
            value: 5,
            amount: itemTotal * 0.05
          },
          products: [
            {
              product: pidStr,
              shop: "111111111111111111111111", // placeholder if shop not populated
              name: it.productName,
              sku: "",
              price: it.unitPrice,
              salePrice: it.unitPrice,
              retailPrice: it.unitPrice,
              wholeSalePrice: it.unitPrice,
              quantity: num(it.quantity, 1),
              variant: (it.color ? `Color: ${it.color} ` : "") + (it.size ? `Size: ${it.size}` : ""),
              subtotal: itemTotal
            }
          ]
        };
        return orderItem;
      })
      .filter((item) => !!item);

    if (orderItems.length === 0) {
      toast.error("No valid items in cart.");
      return null;
    }

    const totalQuantity = orderItems.reduce((sum, item) => sum + item.quantity, 0);
    let grandTotal = orderItems.reduce((sum, item) => sum + item.totalAmount.total, 0);

    // Add shipping charge
    grandTotal += finalShippingCharge;

    if (appliedCoupon) {
      if (appliedCoupon.type === "percentage") {
        const discountAmount = (subTotal * appliedCoupon.discountAmount) / 100;
        grandTotal -= discountAmount;
      } else if (appliedCoupon.type === "fixed") {
        grandTotal -= appliedCoupon.discountAmount;
      }
    }

    const nameParts = formData.fullName.trim().split(' ');
    const firstName = nameParts[0] || formData.fullName.trim();
    const lastName = nameParts.slice(1).join(' ') || firstName;

    const payload: CreateOrderInput = {
      orderBy: "507f1f77bcf86cd799439011",
      userRole: "customer" as const,
      status: "pending" as const,
      isCancelled: false,
      totalQuantity,
      orderInfo: orderItems,
      customerInfo: {
        firstName,
        lastName,
        phone: formData.phone,
        address: formData.address,
        country: formData.country,
      },
      paymentInfo: "cash-on",
      totalAmount: grandTotal
    };
    return payload;
  };

  const handlePlaceOrder = async () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 600);

    if (!validateForm()) return;
    if (cartItems.length === 0) {
      toast.error("আপনার কার্ট খালি। পণ্য যোগ করুন।");
      return;
    }
    const finalOrder = buildOrderPayload();
    if (!finalOrder) return;

    try {
      setCreateOrderLoading(true);
      const response = await createOrder(finalOrder as any).unwrap();

      // Track purchase
      trackPurchase({
        transaction_id: response._id || makeTracking(),
        value: finalTotal,
        currency: 'BDT',
        tax: 0,
        shipping: finalShippingCharge,
        items: cartItems.map(item => ({
          item_id: item.productId,
          item_name: item.productName,
          price: item.unitPrice,
          quantity: item.quantity,
        })),
      });

      clearCarts();
      setAppliedCoupon(null);
      setPromoCode("");
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        postalCode: "",
        country: "Bangladesh",
      });
      setCreatedOrderId(response._id || null);
      setShowThanksModal(true);

    } catch (error) {
      toast.error(
        (error as any)?.data?.message || "অর্ডার ব্যর্থ হয়েছে। আবার চেষ্টা করুন।"
      );
    } finally {
      setCreateOrderLoading(false);
    }
  };



  // ---------- UI (unchanged structure) ----------
  return (
    <>
      {/* Thanks Modal */}
      {showThanksModal && (
        <div className="fixed inset-0  bg-opacity-50 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 sm:p-8 w-full max-w-sm sm:max-w-md text-center shadow-2xl">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
              অর্ডার সফল হয়েছে!
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mb-6">
              আপনার অর্ডারের জন্য ধন্যবাদ। আমরা শীঘ্রই এটি প্রসেস করব।
            </p>
            <div className="flex flex-col gap-3">
              <Button
                onClick={() => {
                  if (createdOrderId) {
                    window.open(`/invoice/${createdOrderId}`, "_blank");
                  } else {
                    toast.error("Invoice is missing order ID");
                  }
                }}
                className="bg-black hover:bg-gray-800 h-11 sm:h-10 text-white flex items-center justify-center gap-2 font-bold"
              >
                ডাউনলোড ইনভয়েস (Download Invoice)
              </Button>
              <Button
                onClick={() => {
                  setShowThanksModal(false);
                  router.push('/product-listing');
                }}
                className="btn-primary-custom h-11 sm:h-10 font-bold hover:opacity-90 transition-opacity"
              >
                আরো কেনাকাটা করুন
              </Button>
              <Button
                onClick={() => setShowThanksModal(false)}
                variant="outline"
                className="border-gray-300 h-11 sm:h-10"
              >
                বন্ধ করুন
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="w-full">
        <div className="w-full max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              অর্ডার সম্পন্ন করুন
            </h1>
          </div>
          {/* Main Grid Wrapped in Form */}
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="flex flex-col lg:grid lg:grid-cols-3 gap-6 md:gap-8">
              {/* Left Column */}
              <div className="lg:col-span-2 bg-white rounded-xl p-4 md:p-6 shadow-sm border border-gray-100">
                {/* Cart Items */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">আপনার পণ্য</h3>
                    <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                      {cartItems.length} টি
                    </span>
                  </div>
                  {cartItems.length > 0 ? (
                    <div className="space-y-3 max-h-48 overflow-y-auto mobile-scrollbar">
                      {cartItems.map((item) => (
                        <div
                          key={item.productId}
                          className="flex flex-col md:flex-row md:items-center gap-3 p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <div className="w-12 h-12 md:w-16 md:h-16 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <div className="w-8 h-8 md:w-10 md:h-10 relative rounded overflow-hidden">
                                <Image
                                  src={item.productImage}
                                  alt={item.productName}
                                  fill
                                  className="object-cover"
                                  sizes="40px"
                                  unoptimized
                                />
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {item.productName}
                              </p>
                              <p className="text-xs text-gray-600">
                                ৳{(item.unitPrice ?? 0).toFixed(2)} each
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveItem(item.productId)}
                              className="md:hidden flex-shrink-0"
                            >
                              <X className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                          <div className="flex items-center justify-between md:justify-end gap-3">
                            <div className="flex items-center space-x-1 md:space-x-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleQtyChange(item.productId, "dec")
                                }
                                disabled={item.quantity <= 1}
                                className="h-7 w-7 md:h-8 md:w-8 p-0"
                              >
                                <Minus className="w-3 h-3 md:w-4 md:h-4" />
                              </Button>
                              <span className="w-6 md:w-8 text-center text-sm font-medium">
                                {item.quantity}
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleQtyChange(item.productId, "inc")
                                }
                                className="h-7 w-7 md:h-8 md:w-8 p-0"
                              >
                                <Plus className="w-3 h-3 md:w-4 md:h-4" />
                              </Button>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-gray-900">
                                ৳{(item.totalAmount ?? 0).toFixed(2)}
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveItem(item.productId)}
                              className="hidden md:flex"
                            >
                              <X className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">কার্টে কোনো পণ্য নেই</p>
                  )}
                </div>

                {/* Order Summary Section - Shows after cart items on mobile only */}
                <div className="lg:hidden mb-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-3 border-b">
                    অর্ডার সারাংশ
                  </h3>
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">সাবটোটাল :</span>
                      <span className="text-gray-900">৳{subTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">ডেলিভারি চার্জ :</span>
                      <span className={finalShippingCharge === 0 ? "text-green-600" : "text-gray-900"}>
                        {finalShippingCharge === 0 ? "ফ্রি" : `৳${finalShippingCharge.toFixed(2)}`}
                      </span>
                    </div>
                    {appliedCoupon && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {appliedCoupon.type === "free-shipping" ? "ফ্রি ডেলিভারি" : "ছাড়"}
                        </span>
                        <span className="text-green-600">
                          {appliedCoupon.type === "free-shipping"
                            ? "ফ্রি"
                            : `-৳${discount.toFixed(2)}`}
                        </span>
                      </div>
                    )}
                    <div className="border-t pt-3">
                      <div className="flex justify-between font-medium">
                        <span className="text-gray-900">মোট :</span>
                        <span className="text-gray-900">৳{finalTotal.toFixed(2)}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Including VAT</p>
                    </div>
                  </div>

                  {/* Free Shipping Notice - Mobile */}
                  {(() => {
                    const threshold = (settingsData as any)?.freeDeliveryThreshold || 0;
                    if (threshold > 0 && subTotal < threshold) {
                      return (
                        <div className="rounded-lg bg-blue-50 p-3 mb-4">
                          <p className="text-xs text-blue-800 flex items-center">
                            <Truck className="w-3 h-3 mr-1" />
                            ৳{threshold} এর বেশি অর্ডারে ফ্রি ডেলিভারি!
                          </p>
                          <p className="text-xs text-blue-600 mt-1">
                            আরো ৳{(threshold - subTotal).toFixed(2)} যোগ করুন।
                          </p>
                        </div>
                      );
                    }
                    if (threshold > 0 && subTotal >= threshold) {
                      return (
                        <div className="rounded-lg bg-green-50 p-3 mb-4">
                          <p className="text-xs text-green-800 flex items-center">
                            <Truck className="w-3 h-3 mr-1" />
                            🎉 আপনি ফ্রি ডেলিভারি পাচ্ছেন!
                          </p>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {/* Available Coupons - Mobile */}
                  {couponsData && couponsData.length > 0 && (
                    <div className="border-t pt-4 mb-4">
                      <p className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                        <Tag className="w-4 h-4 mr-2 text-orange-500" />
                        Available Coupons
                      </p>
                      <div className="space-y-2 max-h-32 overflow-y-auto mobile-scrollbar">
                        {couponsData
                          .filter((coupon: Coupon) => coupon.isApproved)
                          .map((coupon: Coupon) => {
                            const isEligible = subTotal >= coupon.minimumPurchaseAmount;
                            const isExpired = new Date(coupon.expireDate) < new Date();
                            return (
                              <div
                                key={coupon._id}
                                className={`p-2 rounded-lg border text-xs ${isEligible && !isExpired
                                  ? "border-green-200 bg-green-50"
                                  : "border-gray-200 bg-gray-50"
                                  }`}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono font-bold text-orange-600">
                                        {coupon.code}
                                      </span>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => copyCouponCode(coupon.code)}
                                        className="h-5 w-5 p-0 hover:bg-orange-100"
                                      >
                                        <Copy className="w-3 h-3" />
                                      </Button>
                                    </div>
                                    <p className="text-gray-600 mt-1">{coupon.description}</p>
                                    <p className="text-gray-500 mt-1">
                                      {coupon.type === "free-shipping"
                                        ? "ফ্রি ডেলিভারি"
                                        : coupon.type === "percentage"
                                          ? `${coupon.discountAmount}% ছাড়`
                                          : `৳${coupon.discountAmount} ছাড়`}
                                      {" • সর্বনিম্ন: ৳"}{coupon.minimumPurchaseAmount}
                                    </p>
                                  </div>
                                  {!isEligible && (
                                    <span className="text-red-500 text-xs">
                                      আরো ৳{(coupon.minimumPurchaseAmount - subTotal).toFixed(2)} প্রয়োজন
                                    </span>
                                  )}
                                  {isExpired && (
                                    <span className="text-red-500 text-xs">মেয়াদ শেষ</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {/* Promo Code - Mobile */}
                  <div className="border-t pt-4">
                    <p className="text-sm font-medium text-gray-900 mb-2">
                      Apply Coupon Code
                    </p>
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div>
                          <p className="text-sm font-medium text-green-800">
                            {appliedCoupon.code} Applied
                          </p>
                          <p className="text-xs text-green-600">
                            {appliedCoupon.description}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={removeCoupon}
                          className="text-red-600 hover:text-red-800 hover:bg-red-50"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <Input
                          placeholder="কুপন কোড লিখুন"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                          className="flex-1 h-10"
                        />
                        <Button
                          type="button"
                          onClick={applyPromoCode}
                          className="btn-primary-custom hover:opacity-90 font-bold h-10 w-full px-4"
                        >
                          Apply
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center mr-3">
                    <Truck className="w-4 h-4 text-orange-600" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    ডেলিভারি ঠিকানার তথ্য
                  </h2>
                </div>
                <div className="space-y-5">
                  <div>
                    <Label
                      htmlFor="fullName"
                      className="text-sm font-bold"
                    >
                      পূর্ণ নাম
                    </Label>
                    <Input
                      required
                      id="fullName"
                      placeholder="আপনার পূর্ণ নাম লিখুন"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className={`mt-1 ${formErrors.fullName ? "border-red-500" : ""
                        }`}
                    />
                    {formErrors.fullName && (
                      <p className="mt-1 text-xs text-red-500">
                        {formErrors.fullName}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-sm font-bold">
                      ফোন নাম্বার
                    </Label>
                    <Input
                      required
                      id="phone"
                      type="tel"
                      placeholder="আপনার ফোন নম্বর লিখুন"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className={`mt-1 ${formErrors.phone ? "border-red-500" : ""
                        }`}
                    />
                    {formErrors.phone && (
                      <p className="mt-1 text-xs text-red-500">
                        {formErrors.phone}
                      </p>
                    )}
                  </div>
                  {/* Address */}
                  <div>
                    <Label htmlFor="address" className="text-sm font-bold">
                      ঠিকানা
                    </Label>
                    <Input
                      required
                      id="address"
                      placeholder="আপনার সম্পূর্ণ ঠিকানা লিখুন"
                      value={formData.address}
                      onChange={handleInputChange}
                      className={`mt-1 ${formErrors.address ? "border-red-500" : ""
                        }`}
                    />
                    {formErrors.address && (
                      <p className="mt-1 text-xs text-red-500">
                        {formErrors.address}
                      </p>
                    )}
                  </div>

                </div>

                {/* Place Order Button */}
                <div className="mt-6">
                  {/* Cash on Delivery Text */}
                  <div className="mb-3 p-3  rounded-lg border border-green-100">
                    <p className="text-sm font-normal text-green-800 text-center">
                      ক্যাশ অন ডেলিভারিতে অর্ডার করুন।
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={handlePlaceOrder}
                    className={`btn-primary-custom hover:opacity-90 h-12 w-full text-base font-bold transition-all shadow-md ${isShaking ? 'animate-shake' : ''}`}
                    disabled={createOrderLoading || cartItems.length === 0}
                  >
                    {createOrderLoading ? "অর্ডার প্রসেস হচ্ছে..." : "অর্ডার করুন"}
                  </Button>
                  <style jsx>{`
                      @keyframes shake {
                        0%, 100% { transform: translateX(0); }
                        10%, 30%, 50%, 70%, 90% { transform: translateX(-3px); }
                        20%, 40%, 60%, 80% { transform: translateX(3px); }
                      }
                      .animate-shake {
                        animation: shake 0.6s ease-in-out;
                      }
                    `}</style>
                </div>
              </div>
              {/* Right Column - Order Summary (Hidden on mobile, visible on desktop) */}
              <div className="hidden lg:block bg-white rounded-xl p-4 md:p-6 shadow-sm border border-gray-100 h-fit lg:sticky lg:top-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 md:mb-6 pb-3 border-b">
                  অর্ডার সারাংশ
                </h2>
                <div className="space-y-3 mb-4 md:mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">সাবটোটাল :</span>
                    <span className="text-gray-900">৳{subTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">ডেলিভারি চার্জ :</span>
                    <span className={finalShippingCharge === 0 ? "text-green-600" : "text-gray-900"}>
                      {finalShippingCharge === 0 ? "ফ্রি" : `৳${finalShippingCharge.toFixed(2)}`}
                    </span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        {appliedCoupon.type === "free-shipping" ? "ফ্রি ডেলিভারি" : "ছাড়"}
                      </span>
                      <span className="text-green-600">
                        {appliedCoupon.type === "free-shipping"
                          ? "ফ্রি"
                          : `-৳${discount.toFixed(2)}`}
                      </span>
                    </div>
                  )}
                  <div className="border-t pt-3">
                    <div className="flex justify-between font-medium">
                      <span className="text-gray-900">মোট :</span>
                      <span className="text-gray-900">
                        ৳{finalTotal.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Including VAT</p>
                  </div>
                </div>
                {/* Security Badge */}
                <div className="flex items-center justify-center space-x-2 mb-4 p-3 bg-gray-50 rounded-lg">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="text-xs text-gray-600">
                    Secure SSL encrypted checkout
                  </span>
                </div>
                {/* Free Shipping Notice */}
                {(() => {
                  const threshold = (settingsData as any)?.freeDeliveryThreshold || 0;
                  if (threshold > 0 && subTotal < threshold) {
                    return (
                      <div className="rounded-lg bg-blue-50 p-3 mb-4">
                        <p className="text-xs text-blue-800 flex items-center">
                          <Truck className="w-3 h-3 mr-1" />
                          ৳{threshold} এর বেশি অর্ডারে ফ্রি ডেলিভারি!
                        </p>
                        <p className="text-xs text-blue-600 mt-1">
                          আরো ৳{(threshold - subTotal).toFixed(2)} যোগ করুন।
                        </p>
                      </div>
                    );
                  }
                  if (threshold > 0 && subTotal >= threshold) {
                    return (
                      <div className="rounded-lg bg-green-50 p-3 mb-4">
                        <p className="text-xs text-green-800 flex items-center">
                          <Truck className="w-3 h-3 mr-1" />
                          🎉 আপনি ফ্রি ডেলিভারি পাচ্ছেন!
                        </p>
                      </div>
                    );
                  }
                  return null;
                })()}
                {/* Available Coupons */}
                {couponsData && couponsData.length > 0 && (
                  <div className="border-t pt-4 mb-4">
                    <p className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                      <Tag className="w-4 h-4 mr-2 text-orange-500" />
                      Available Coupons
                    </p>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {couponsData
                        .filter((coupon: Coupon) => coupon.isApproved)
                        .map((coupon: Coupon) => {
                          const isEligible = subTotal >= coupon.minimumPurchaseAmount;
                          const isExpired = new Date(coupon.expireDate) < new Date();
                          return (
                            <div
                              key={coupon._id}
                              className={`p-2 rounded-lg border text-xs ${isEligible && !isExpired
                                ? "border-green-200 bg-green-50"
                                : "border-gray-200 bg-gray-50"
                                }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono font-bold text-orange-600">
                                      {coupon.code}
                                    </span>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => copyCouponCode(coupon.code)}
                                      className="h-5 w-5 p-0 hover:bg-orange-100"
                                    >
                                      <Copy className="w-3 h-3" />
                                    </Button>
                                  </div>
                                  <p className="text-gray-600 mt-1">{coupon.description}</p>
                                  <p className="text-gray-500 mt-1">
                                    {coupon.type === "free-shipping"
                                      ? "ফ্রি ডেলিভারি"
                                      : coupon.type === "percentage"
                                        ? `${coupon.discountAmount}% ছাড়`
                                        : `৳${coupon.discountAmount} ছাড়`}
                                    {" • সর্বনিম্ন: ৳"}{coupon.minimumPurchaseAmount}
                                  </p>
                                </div>
                                {!isEligible && (
                                  <span className="text-red-500 text-xs">
                                    আরো ৳{(coupon.minimumPurchaseAmount - subTotal).toFixed(2)} প্রয়োজন
                                  </span>
                                )}
                                {isExpired && (
                                  <span className="text-red-500 text-xs">মেয়াদ শেষ</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Promo Code */}
                <div className="border-t pt-4">
                  <p className="text-sm font-medium text-gray-900 mb-2">
                    Apply Coupon Code
                  </p>
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-green-800">
                          {appliedCoupon.code} Applied
                        </p>
                        <p className="text-xs text-green-600">
                          {appliedCoupon.description}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={removeCoupon}
                        className="text-red-600 hover:text-red-800 hover:bg-red-50"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col md:flex-row gap-2">
                      <Input
                        placeholder="কুপন কোড লিখুন"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                        className="flex-1 h-10"
                      />
                      <Button
                        type="button"
                        onClick={applyPromoCode}
                        className="btn-primary-custom hover:opacity-90 font-bold h-10 w-full md:w-auto px-4"
                      >
                        Apply
                      </Button>
                    </div>
                  )}
                </div>
              </div>
              {/* End Right Column */}
            </div>
          </form>
        </div>
      </div>
    </>
  );
}