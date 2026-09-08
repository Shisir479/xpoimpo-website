"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Package,
  Heart,
  CreditCard,
  MapPin,
  TrendingUp,
  ShoppingBag,
  Truck,
  User,
  Lock,
  ArrowRight,
  Eye,
  Printer,
  Clock,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useGetAllOrdersQuery } from "@/redux/featured/order/orderApi";
import { useGetSingleUserQuery } from "@/redux/featured/user/userApi";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { selectWishlistItems } from "@/redux/featured/wishlist/wishlistSlice";
import {
  displayCustomer,
  statusLabel,
  itemsCount,
  orderTotal,
  ymd,
  statusBadgeClass,
  trackingNumber,
  extractOrderItems,
  toOrderLines,
} from "@/utils/order";
import { OrderDetailsContent } from "@/components/modules/OrderDetailsContent/OrderDetailsContent";
import Image from "next/image";
import type { IOrder } from "@/types/order";

export default function UserDashboardPage() {
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const wishlistItems = useAppSelector(selectWishlistItems);

  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id;
  const userEmail = session?.user?.email || currentUser?.email;
  const userName = session?.user?.name || currentUser?.name || "Customer";

  const { data: userData } = useGetSingleUserQuery(userId as string, {
    skip: !userId,
  });

  const {
    data: allOrders,
    isLoading: ordersLoading,
  } = useGetAllOrdersQuery(undefined, {
    refetchOnFocus: true,
  });

  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ─── Filter orders for current user ───────────────────────────────────────
  const userOrders = useMemo(() => {
    if (!allOrders || allOrders.length === 0) return [];
    if (!userId && !userEmail) return allOrders;

    return allOrders.filter((ord) => {
      if (userId) {
        if (typeof ord.orderBy === "string" && ord.orderBy === userId) return true;
        if (
          typeof ord.orderBy === "object" &&
          ord.orderBy &&
          (ord.orderBy._id === userId || (ord.orderBy as any).id === userId)
        )
          return true;
      }
      const lines = toOrderLines(ord.orderInfo);
      if (userId && lines.some((l) => l.orderBy === userId || (l as any).user === userId)) {
        return true;
      }
      if (userEmail) {
        const rawCustomer = ord.customerInfo;
        if (
          typeof rawCustomer === "object" &&
          rawCustomer?.email &&
          rawCustomer.email.toLowerCase().trim() === userEmail.toLowerCase().trim()
        ) {
          return true;
        }
        if (
          typeof ord.orderBy === "object" &&
          ord.orderBy?.email &&
          ord.orderBy.email.toLowerCase().trim() === userEmail.toLowerCase().trim()
        ) {
          return true;
        }
      }
      if (userName && userName.trim().length >= 3) {
        const custName = displayCustomer(ord).toLowerCase().trim();
        if (custName === userName.toLowerCase().trim()) {
          return true;
        }
      }
      return false;
    });
  }, [allOrders, userId, userEmail, userName]);

  // ─── Stats computation ──────────────────────────────────────────────────
  const stats = useMemo(() => {
    let pendingCount = 0;
    let totalSpent = 0;

    userOrders.forEach((ord) => {
      const st = statusLabel(ord).toLowerCase();
      if (st === "pending" || st === "processing" || st === "shipped") pendingCount++;
      if (st !== "cancelled") {
        totalSpent += orderTotal(ord);
      }
    });

    return {
      totalOrders: userOrders.length,
      activeOrders: pendingCount,
      wishlistCount: wishlistItems.length,
      addressCount: Array.isArray(userData?.address) ? userData.address.length : 0,
      totalSpent,
    };
  }, [userOrders, wishlistItems, userData]);

  const recentOrders = useMemo(() => userOrders.slice(0, 5), [userOrders]);

  const handleViewOrder = (order: IOrder) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  return (
    <div className="w-full space-y-6">
      {/* ─── Welcome Header Banner ─── */}
      <div className="bg-gradient-to-r from-slate-900 via-[#1b263b] to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-1.5 relative z-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-red-500/20 text-[#ff4d4f] text-xs font-bold border border-red-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Customer Dashboard
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Welcome back, {userName}!
          </h1>
          <p className="text-xs sm:text-sm text-gray-300">
            {userEmail} • Track orders, manage wishlists, and update account preferences.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-1 shrink-0">
          <Link href="/product-listing">
            <Button className="bg-[#eb1c24] hover:bg-red-700 text-white font-bold text-xs sm:text-sm rounded-xl h-11 px-5 shadow-md">
              <ShoppingBag className="w-4 h-4 mr-1.5" />
              Start Shopping
            </Button>
          </Link>
          <Link href="/track-order">
            <Button variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20 font-semibold text-xs sm:text-sm rounded-xl h-11 px-4">
              <Truck className="w-4 h-4 mr-1.5" />
              Track Order
            </Button>
          </Link>
        </div>
      </div>

      {/* ─── Metric Stat Cards ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Orders */}
        <Link href="/dashboard/orders" className="group">
          <Card className="bg-white border border-gray-100 rounded-2xl shadow-xs hover:border-orange-200 transition-all">
            <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500">Total Orders</p>
                <p className="text-lg sm:text-xl font-black text-gray-900 mt-0.5">
                  {stats.totalOrders}
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Active Orders */}
        <Link href="/dashboard/orders" className="group">
          <Card className="bg-white border border-gray-100 rounded-2xl shadow-xs hover:border-amber-200 transition-all">
            <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500">Active Orders</p>
                <p className="text-lg sm:text-xl font-black text-amber-600 mt-0.5">
                  {stats.activeOrders}
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Wishlist Items */}
        <Link href="/dashboard/wishlistItems" className="group">
          <Card className="bg-white border border-gray-100 rounded-2xl shadow-xs hover:border-red-200 transition-all">
            <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-red-50 text-red-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500">Wishlist Items</p>
                <p className="text-lg sm:text-xl font-black text-red-600 mt-0.5">
                  {stats.wishlistCount}
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Total Spent */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-xs p-4 sm:p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500">Total Spent</p>
            <p className="text-lg sm:text-xl font-black text-gray-900 mt-0.5">
              ৳{stats.totalSpent.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* ─── Main Content Grid: Recent Orders & Quick Shortcuts ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Recent Orders (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-[#eb1c24]" />
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                Recent Orders
              </h2>
            </div>
            <Link
              href="/dashboard/orders"
              className="text-xs font-bold text-[#eb1c24] hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {ordersLoading ? (
            <div className="py-12 text-center space-y-2">
              <div className="w-8 h-8 border-2 border-red-200 border-t-[#eb1c24] rounded-full animate-spin mx-auto" />
              <p className="text-xs text-gray-500">Loading orders...</p>
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="py-12 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 space-y-3">
              <Package className="w-10 h-10 text-gray-400 mx-auto" />
              <div>
                <p className="text-sm font-bold text-gray-800">No orders placed yet</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Browse products and make your first order!
                </p>
              </div>
              <Link href="/product-listing">
                <Button className="bg-[#eb1c24] hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs">
                  Start Shopping
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((ord) => {
                const status = statusLabel(ord);
                const total = orderTotal(ord);
                const count = itemsCount(ord);
                const items = extractOrderItems(ord);

                return (
                  <div
                    key={ord._id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-gray-50/70 border border-gray-200/70 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex -space-x-2 overflow-hidden shrink-0">
                        {items.slice(0, 2).map((it, idx) => (
                          <div
                            key={`${it.id}-${idx}`}
                            className="w-10 h-10 rounded-xl overflow-hidden bg-white border border-gray-200 relative shrink-0 shadow-xs"
                          >
                            <Image
                              src={it.image || "/default_product.jpg"}
                              alt={it.name}
                              fill
                              className="object-cover"
                              sizes="40px"
                              unoptimized={it.image?.startsWith("http")}
                            />
                          </div>
                        ))}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs sm:text-sm text-gray-900">
                            #{ord._id.slice(-8).toUpperCase()}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${statusBadgeClass(
                              status
                            )}`}
                          >
                            {status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {ymd(ord.createdAt)} • {count} item{count > 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-200/60">
                      <span className="text-sm font-black text-gray-900">
                        ৳{total.toFixed(0)}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewOrder(ord)}
                          className="h-8 px-2.5 rounded-xl border-gray-200 text-gray-700 hover:bg-orange-50 hover:text-orange-600 font-semibold text-xs gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(`/invoice/${ord._id}`, "_blank")}
                          className="h-8 px-2 rounded-xl text-gray-500 hover:text-black hover:bg-gray-100"
                          title="Print Invoice"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Quick Shortcuts & Activity (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Actions Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <TrendingUp className="w-5 h-5 text-[#eb1c24]" />
              <h3 className="font-bold text-base text-gray-900">
                Quick Shortcuts
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/dashboard/orders"
                className="p-3 rounded-2xl bg-gray-50/80 hover:bg-red-50 hover:border-red-200 border border-gray-200/70 transition-all flex flex-col items-center text-center gap-1.5 group"
              >
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Package className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-gray-800 group-hover:text-[#eb1c24]">
                  My Orders
                </span>
              </Link>

              <Link
                href="/track-order"
                className="p-3 rounded-2xl bg-gray-50/80 hover:bg-red-50 hover:border-red-200 border border-gray-200/70 transition-all flex flex-col items-center text-center gap-1.5 group"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Truck className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-gray-800 group-hover:text-[#eb1c24]">
                  Track Order
                </span>
              </Link>

              <Link
                href="/dashboard/wishlistItems"
                className="p-3 rounded-2xl bg-gray-50/80 hover:bg-red-50 hover:border-red-200 border border-gray-200/70 transition-all flex flex-col items-center text-center gap-1.5 group"
              >
                <div className="w-8 h-8 rounded-xl bg-red-100 text-red-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Heart className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-gray-800 group-hover:text-[#eb1c24]">
                  Wishlist
                </span>
              </Link>

              <Link
                href="/dashboard/addressesPage"
                className="p-3 rounded-2xl bg-gray-50/80 hover:bg-red-50 hover:border-red-200 border border-gray-200/70 transition-all flex flex-col items-center text-center gap-1.5 group"
              >
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <MapPin className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-gray-800 group-hover:text-[#eb1c24]">
                  Addresses
                </span>
              </Link>

              <Link
                href="/dashboard/profile"
                className="p-3 rounded-2xl bg-gray-50/80 hover:bg-red-50 hover:border-red-200 border border-gray-200/70 transition-all flex flex-col items-center text-center gap-1.5 group"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <User className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-gray-800 group-hover:text-[#eb1c24]">
                  Profile
                </span>
              </Link>

              <Link
                href="/dashboard/changePasswordPage"
                className="p-3 rounded-2xl bg-gray-50/80 hover:bg-red-50 hover:border-red-200 border border-gray-200/70 transition-all flex flex-col items-center text-center gap-1.5 group"
              >
                <div className="w-8 h-8 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Lock className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-gray-800 group-hover:text-[#eb1c24]">
                  Password
                </span>
              </Link>
            </div>
          </div>

          {/* Customer Support Notice */}
          <div className="p-5 rounded-3xl bg-slate-900 text-white space-y-3">
            <h4 className="font-bold text-sm text-white">Need Delivery Support?</h4>
            <p className="text-xs text-gray-400 leading-relaxed">
              If you have any questions about an order or delivery, our customer care team is ready to assist you.
            </p>
            <Link href="/contact-us">
              <Button className="w-full bg-[#eb1c24] hover:bg-red-700 text-white text-xs font-bold rounded-xl h-10 mt-1">
                Contact Customer Care
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ─── Responsive Order Details Modal ─── */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:w-full sm:max-w-2xl md:max-w-3xl lg:max-w-4xl p-0 overflow-hidden rounded-3xl border-0 shadow-2xl">
          {selectedOrder && (
            <OrderDetailsContent
              order={selectedOrder}
              onClose={() => setIsModalOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
