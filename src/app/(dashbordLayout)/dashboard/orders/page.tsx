"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Eye,
  Search,
  Printer,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  RefreshCw,
  Copy,
  Receipt,
  UserCheck,
} from "lucide-react";
import { useGetAllOrdersQuery } from "@/redux/featured/order/orderApi";
import type { IOrder } from "@/types/order";
import {
  displayCustomer,
  statusLabel,
  itemsCount,
  orderTotal,
  ymd,
  statusBadgeClass,
  trackingNumber,
  paymentMethodLabel,
  extractOrderItems,
  toOrderLines,
} from "@/utils/order";
import { OrderDetailsContent } from "@/components/modules/OrderDetailsContent/OrderDetailsContent";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";

type FilterStatus = "all" | "pending" | "processing" | "shipped" | "delivered" | "cancelled";

export default function MyOrdersPage() {
  const { data: session, status: authStatus } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);

  const currentUserId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id;
  const currentUserEmail = session?.user?.email || currentUser?.email;
  const currentUserName = session?.user?.name || currentUser?.name;

  const {
    data: orders,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAllOrdersQuery(undefined, {
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeStatus, setActiveStatus] = useState<FilterStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  const handleViewOrder = (order: IOrder) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  };

  // ─── Filter orders by the current logged-in user ───────────────────────────
  const userOrders = useMemo(() => {
    if (!orders || orders.length === 0) return [];
    if (!currentUserId && !currentUserEmail) return orders;

    const filtered = orders.filter((ord) => {
      // 1. Direct orderBy ID match
      if (currentUserId) {
        if (typeof ord.orderBy === "string" && ord.orderBy === currentUserId) return true;
        if (
          typeof ord.orderBy === "object" &&
          ord.orderBy &&
          (ord.orderBy._id === currentUserId || (ord.orderBy as any).id === currentUserId)
        )
          return true;
      }

      // 2. Line orderBy ID match
      const lines = toOrderLines(ord.orderInfo);
      if (
        currentUserId &&
        lines.some((l) => l.orderBy === currentUserId || (l as any).user === currentUserId)
      ) {
        return true;
      }

      // 3. Email match in customerInfo or orderBy
      if (currentUserEmail) {
        const rawCustomer = ord.customerInfo;
        if (
          typeof rawCustomer === "object" &&
          rawCustomer?.email &&
          rawCustomer.email.toLowerCase().trim() === currentUserEmail.toLowerCase().trim()
        ) {
          return true;
        }
        if (
          typeof ord.orderBy === "object" &&
          ord.orderBy?.email &&
          ord.orderBy.email.toLowerCase().trim() === currentUserEmail.toLowerCase().trim()
        ) {
          return true;
        }
      }

      // 4. Name match in customerInfo if name exists and has at least 3 chars
      if (currentUserName && currentUserName.trim().length >= 3) {
        const custName = displayCustomer(ord).toLowerCase().trim();
        if (custName === currentUserName.toLowerCase().trim()) {
          return true;
        }
      }

      return false;
    });

    return filtered;
  }, [orders, currentUserId, currentUserEmail, currentUserName]);

  // ─── Stats computation (for current user's orders) ────────────────────────
  const stats = useMemo(() => {
    const list = userOrders;
    let pendingCount = 0;
    let deliveredCount = 0;
    let totalSpent = 0;

    list.forEach((ord) => {
      const st = statusLabel(ord).toLowerCase();
      if (st === "pending" || st === "processing") pendingCount++;
      if (st === "delivered" || st === "completed") deliveredCount++;
      if (st !== "cancelled") {
        totalSpent += orderTotal(ord);
      }
    });

    return {
      total: list.length,
      pending: pendingCount,
      delivered: deliveredCount,
      spent: totalSpent,
    };
  }, [userOrders]);

  // ─── Filtering & Search ──────────────────────────────────────────────────
  const filteredOrders = useMemo(() => {
    return userOrders.filter((ord) => {
      const st = statusLabel(ord).toLowerCase();

      // Status filter
      if (activeStatus !== "all") {
        if (activeStatus === "pending" && st !== "pending") return false;
        if (activeStatus === "processing" && st !== "processing") return false;
        if (
          activeStatus === "shipped" &&
          !["shipped", "out for delivery", "at local facility"].includes(st)
        )
          return false;
        if (
          activeStatus === "delivered" &&
          !["delivered", "completed"].includes(st)
        )
          return false;
        if (activeStatus === "cancelled" && st !== "cancelled") return false;
      }

      // Search filter (ID, tracking, customer name, items)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const idMatch = ord._id?.toLowerCase().includes(q);
        const trackingMatch = trackingNumber(ord)?.toLowerCase().includes(q);
        const customerMatch = displayCustomer(ord)?.toLowerCase().includes(q);
        const items = extractOrderItems(ord);
        const productMatch = items.some((it) => it.name.toLowerCase().includes(q));

        if (!idMatch && !trackingMatch && !customerMatch && !productMatch) {
          return false;
        }
      }

      return true;
    });
  }, [userOrders, activeStatus, searchQuery]);

  // ─── Pagination ──────────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const pagedOrders = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, page]);

  // Reset page when filters change
  const handleStatusTab = (status: FilterStatus) => {
    setActiveStatus(status);
    setPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  const isPageLoading = isLoading || authStatus === "loading";

  return (
    <div className="w-full space-y-6">
      {/* ─── Page Title Bar ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-gray-900">
              My Orders
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#eb1c24] text-xs font-bold">
              {userOrders.length} {userOrders.length === 1 ? "Order" : "Orders"}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            {currentUserName ? (
              <span className="flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600 inline" />
                <span>Orders for <strong>{currentUserName}</strong> ({currentUserEmail || currentUserId})</span>
              </span>
            ) : (
              "Track, view details, and manage your recent purchases and invoices."
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="rounded-xl text-xs font-semibold gap-1.5 h-10 border-gray-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-orange-600" : ""}`} />
            <span>Refresh</span>
          </Button>

          <Link href="/product-listing">
            <Button className="rounded-xl bg-[#eb1c24] hover:bg-red-700 text-white text-xs font-bold h-10 gap-1.5 shadow-sm">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Shop More</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* ─── Metric Stat Cards ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Orders */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500">Total Orders</p>
            <p className="text-lg sm:text-xl font-black text-gray-900 mt-0.5">
              {stats.total}
            </p>
          </div>
        </div>

        {/* Pending & Processing */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500">Pending</p>
            <p className="text-lg sm:text-xl font-black text-amber-600 mt-0.5">
              {stats.pending}
            </p>
          </div>
        </div>

        {/* Delivered */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500">Delivered</p>
            <p className="text-lg sm:text-xl font-black text-emerald-600 mt-0.5">
              {stats.delivered}
            </p>
          </div>
        </div>

        {/* Total Spent */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500">Total Spent</p>
            <p className="text-lg sm:text-xl font-black text-gray-900 mt-0.5">
              ৳{stats.spent.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* ─── Filter Tabs & Search Bar ─── */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {[
              { id: "all", label: "All Orders" },
              { id: "pending", label: "Pending" },
              { id: "processing", label: "Processing" },
              { id: "shipped", label: "Shipped" },
              { id: "delivered", label: "Delivered" },
              { id: "cancelled", label: "Cancelled" },
            ].map((tab) => {
              const isActive = activeStatus === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleStatusTab(tab.id as FilterStatus)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    isActive
                      ? "bg-gray-900 text-white shadow-xs"
                      : "bg-gray-100/80 text-gray-600 hover:bg-gray-200/70"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search ID, Tracking, Product..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#eb1c24]/20 focus:border-[#eb1c24] transition-all"
            />
          </div>
        </div>

        {/* ─── Content Section ─── */}
        {isPageLoading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-10 h-10 border-3 border-red-200 border-t-[#eb1c24] rounded-full animate-spin mx-auto" />
            <p className="text-xs text-gray-500 font-medium">Loading your orders...</p>
          </div>
        ) : isError ? (
          <div className="p-8 text-center bg-rose-50 rounded-2xl border border-rose-200 space-y-3">
            <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <h3 className="text-base font-bold text-rose-900">Failed to load orders</h3>
            <p className="text-xs text-rose-700 max-w-md mx-auto">
              {JSON.stringify((error as any)?.data || (error as any)?.message || "An unexpected error occurred.")}
            </p>
            <Button
              onClick={() => refetch()}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl"
            >
              Try Again
            </Button>
          </div>
        ) : userOrders.length === 0 ? (
          /* User has no orders at all */
          <div className="py-16 px-4 text-center bg-gray-50/60 rounded-2xl border border-dashed border-gray-200 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto shadow-xs">
              <Package className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">No orders placed yet</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                You haven&apos;t placed any orders with this account yet. Discover our fresh dairy and grocery products!
              </p>
            </div>
            <Link href="/product-listing">
              <Button className="rounded-xl bg-[#eb1c24] hover:bg-red-700 text-white text-xs font-bold gap-2 shadow-sm">
                <ShoppingBag className="w-4 h-4" />
                <span>Start Shopping</span>
              </Button>
            </Link>
          </div>
        ) : filteredOrders.length === 0 ? (
          /* Filter/search produced zero results */
          <div className="py-14 px-4 text-center bg-gray-50/60 rounded-2xl border border-dashed border-gray-200 space-y-3">
            <Search className="w-8 h-8 text-gray-400 mx-auto" />
            <h3 className="text-sm font-bold text-gray-900">No matching orders found</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              No orders match &quot;{searchQuery || activeStatus}&quot;. Try resetting your filters.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setActiveStatus("all");
                setSearchQuery("");
                setPage(1);
              }}
              className="rounded-xl text-xs font-semibold"
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <>
            {/* ─── Desktop Table View ─── */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200/80">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50/90 text-gray-500 font-bold uppercase tracking-wider border-b border-gray-200 text-[11px]">
                    <th className="py-3.5 px-4">Order / Tracking</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Items</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Payment</th>
                    <th className="py-3.5 px-4">Total</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pagedOrders.map((ord) => {
                    const status = statusLabel(ord);
                    const total = orderTotal(ord);
                    const count = itemsCount(ord);
                    const tracking = trackingNumber(ord);
                    const items = extractOrderItems(ord);
                    const payment = paymentMethodLabel(ord);

                    return (
                      <tr
                        key={ord._id}
                        className="hover:bg-gray-50/70 transition-colors group"
                      >
                        {/* Order ID & Tracking */}
                        <td className="py-4 px-4 font-medium text-gray-900">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-gray-900">
                              #{ord._id.slice(-8).toUpperCase()}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyText(ord._id, "Order ID")}
                              className="text-gray-400 hover:text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Copy ID"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="text-[11px] text-gray-500 font-mono mt-0.5">
                            Track: {tracking}
                          </div>
                        </td>

                        {/* Date */}
                        <td className="py-4 px-4 text-gray-600">
                          <div className="font-medium text-gray-900">
                            {ymd(ord.createdAt)}
                          </div>
                          <div className="text-[10px] text-gray-400">
                            {new Date(ord.createdAt || Date.now()).toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </td>

                        {/* Items Thumbnails & Count */}
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1.5">
                            <div className="flex -space-x-2 overflow-hidden py-1">
                              {items.slice(0, 3).map((it, iIdx) => (
                                <div
                                  key={`${it.id}-${iIdx}`}
                                  className="w-8 h-8 rounded-lg overflow-hidden border-2 border-white bg-gray-100 relative shrink-0 shadow-xs"
                                  title={it.name}
                                >
                                  <Image
                                    src={it.image || "/default_product.jpg"}
                                    alt={it.name}
                                    fill
                                    className="object-cover"
                                    sizes="32px"
                                    unoptimized={it.image?.startsWith("http")}
                                  />
                                </div>
                              ))}
                            </div>
                            <span className="text-[11px] font-semibold text-gray-600 ml-1">
                              {count} item{count > 1 ? "s" : ""}
                            </span>
                          </div>
                        </td>

                        {/* Status Badge */}
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${statusBadgeClass(
                              status
                            )}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {status}
                          </span>
                        </td>

                        {/* Payment */}
                        <td className="py-4 px-4 text-gray-600">
                          <span className="inline-block text-[11px] font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                            {payment}
                          </span>
                        </td>

                        {/* Total */}
                        <td className="py-4 px-4 font-black text-gray-900 text-sm">
                          ৳{total.toFixed(0)}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewOrder(ord)}
                              className="h-8 px-2.5 rounded-lg border-gray-200 text-gray-700 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 transition-colors font-semibold text-xs gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Details</span>
                            </Button>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => window.open(`/invoice/${ord._id}`, "_blank")}
                              className="h-8 px-2 rounded-lg text-gray-500 hover:text-black hover:bg-gray-100"
                              title="Print Invoice"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ─── Mobile Cards View ─── */}
            <div className="block md:hidden space-y-3">
              {pagedOrders.map((ord) => {
                const status = statusLabel(ord);
                const total = orderTotal(ord);
                const count = itemsCount(ord);
                const tracking = trackingNumber(ord);
                const items = extractOrderItems(ord);

                return (
                  <div
                    key={ord._id}
                    className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-xs space-y-3"
                  >
                    {/* Top Row: Order ID & Status */}
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-black text-gray-900 text-sm">
                          #{ord._id.slice(-8).toUpperCase()}
                        </span>
                        <div className="text-[11px] text-gray-400 mt-0.5">
                          {ymd(ord.createdAt)} • {count} item{count > 1 ? "s" : ""}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${statusBadgeClass(
                          status
                        )}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {status}
                      </span>
                    </div>

                    {/* Middle Row: Items preview */}
                    <div className="flex items-center gap-2 py-2 border-y border-gray-100">
                      <div className="flex -space-x-2 overflow-hidden shrink-0">
                        {items.slice(0, 3).map((it, idx) => (
                          <div
                            key={`${it.id}-${idx}`}
                            className="w-10 h-10 rounded-lg overflow-hidden border-2 border-white bg-gray-100 relative shrink-0 shadow-xs"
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
                      <div className="min-w-0 flex-1 text-xs">
                        <p className="font-medium text-gray-800 truncate">
                          {items[0]?.name || "Product"}
                        </p>
                        {items.length > 1 && (
                          <p className="text-[10px] text-gray-400">
                            +{items.length - 1} more item{items.length > 2 ? "s" : ""}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Bottom Row: Total & Actions */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span className="text-[10px] text-gray-400 block uppercase font-bold">
                          Total Amount
                        </span>
                        <span className="text-base font-black text-gray-900">
                          ৳{total.toFixed(0)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(`/invoice/${ord._id}`, "_blank")}
                          className="h-9 px-2.5 rounded-xl border-gray-200 text-gray-700 text-xs font-semibold gap-1"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleViewOrder(ord)}
                          className="h-9 px-3.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold gap-1.5 shadow-sm"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ─── Pagination Footer ─── */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 text-xs text-gray-500">
              <div>
                Showing {(page - 1) * PAGE_SIZE + 1} to{" "}
                {Math.min(page * PAGE_SIZE, filteredOrders.length)} of{" "}
                {filteredOrders.length} orders
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="rounded-xl h-8 px-3 text-xs font-semibold border-gray-200"
                >
                  Previous
                </Button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                  .map((p, idx, arr) => (
                    <div key={p} className="flex items-center">
                      {idx > 0 && arr[idx - 1] !== p - 1 && (
                        <span className="px-1 text-gray-400">...</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setPage(p)}
                        className={`w-8 h-8 rounded-xl font-bold text-xs transition-all ${
                          page === p
                            ? "bg-gray-900 text-white shadow-xs"
                            : "bg-gray-100/70 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {p}
                      </button>
                    </div>
                  ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="rounded-xl h-8 px-3 text-xs font-semibold border-gray-200"
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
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
