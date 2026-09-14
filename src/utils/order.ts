// src/utils/order.ts
import type {
  CustomerInfo,
  IOrder,
  OrderInfo,
  OrderLine,
  LineTotals,
  PopulatedProductInfo,
  SubProduct,
} from "@/types/order";

export interface ExtractedOrderItem {
  id: string;
  name: string;
  image: string;
  variant?: string;
  price: number;
  quantity: number;
  subtotal: number;
  sku?: string;
}

export const toOrderLines = (oi?: OrderInfo): OrderLine[] => {
  if (!oi) return [];
  return Array.isArray(oi) ? oi : [oi];
};

export const displayCustomer = (order: IOrder): string => {
  const raw = order.customerInfo;
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  const c = raw as CustomerInfo | undefined;
  if (c) {
    const name = `${c.firstName ?? ""} ${c.lastName ?? ""}`.trim();
    if (name) return name;
    if (c.email) return c.email;
    if (c.phone) return c.phone;
  }
  if (typeof order.orderBy === "object" && order.orderBy) {
    if (order.orderBy.name) return order.orderBy.name;
    if (order.orderBy.email) return order.orderBy.email;
  }
  return "Valued Customer";
};

export const customerPhone = (order: IOrder): string | undefined => {
  const c = order.customerInfo as CustomerInfo | undefined;
  if (c && typeof c === "object" && c.phone) return c.phone;
  if (typeof order.orderBy === "object" && order.orderBy && order.orderBy.phone) {
    return order.orderBy.phone;
  }
  return undefined;
};

export const customerEmail = (order: IOrder): string | undefined => {
  const c = order.customerInfo as CustomerInfo | undefined;
  if (c && typeof c === "object" && c.email) return c.email;
  if (typeof order.orderBy === "object" && order.orderBy && order.orderBy.email) {
    return order.orderBy.email;
  }
  return undefined;
};

export const customerAddress = (order: IOrder): string => {
  const raw = order.customerInfo;
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  const c = raw as CustomerInfo | undefined;
  if (c && typeof c === "object") {
    const parts = [c.address, c.city, c.postalCode, c.country].filter(Boolean);
    if (parts.length > 0) return parts.join(", ");
  }
  const lines = toOrderLines(order.orderInfo);
  if (lines[0]?.streetAddress) return lines[0].streetAddress;
  return "Address not provided";
};

export const statusLabel = (order: IOrder): string => {
  if (order.isCancelled) return "Cancelled";

  const rawStatus = order.status;
  if (typeof rawStatus === "string" && rawStatus.trim()) {
    const s = rawStatus.toLowerCase().trim();
    if (s === "pending") return "Pending";
    if (s === "processing") return "Processing";
    if (s === "shipped") return "Shipped";
    if (s === "out-for-delivery" || s === "out for delivery") return "Out for delivery";
    if (s === "at-local-facility" || s === "at local facility") return "At local facility";
    if (s === "delivered" || s === "completed") return "Delivered";
    if (s === "cancelled") return "Cancelled";
    return rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);
  }

  const lines = toOrderLines(order.orderInfo);
  const statuses = lines.map((l) => l.status).filter(Boolean) as string[];

  if (!statuses.length) return "Pending";
  if (statuses.every((s) => s.toLowerCase() === "completed" || s.toLowerCase() === "delivered")) return "Delivered";
  if (statuses.some((s) => s.toLowerCase() === "cancelled")) return "Cancelled";
  if (statuses.some((s) => s.toLowerCase().includes("out-for-delivery"))) return "Out for delivery";
  if (statuses.some((s) => s.toLowerCase().includes("shipped"))) return "Shipped";
  if (statuses.some((s) => s.toLowerCase().includes("processing"))) return "Processing";
  if (statuses.some((s) => s.toLowerCase().includes("facility"))) return "At local facility";
  return "Pending";
};

export const itemsCount = (order: IOrder): number => {
  if (typeof order.totalQuantity === "number" && order.totalQuantity > 0) {
    return order.totalQuantity;
  }
  const items = extractOrderItems(order);
  if (items.length > 0) {
    return items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }
  const lines = toOrderLines(order.orderInfo);
  return lines.reduce((sum, l) => sum + (l.quantity || 1), 0) || 1;
};

export const orderTotal = (order: IOrder): number => {
  if (typeof order.totalAmount === "number") return order.totalAmount;
  const t = order.totalAmount as LineTotals | undefined;
  if (t?.total !== undefined) return t.total;
  const lines = toOrderLines(order.orderInfo);
  if (lines[0]?.totalAmount?.total !== undefined) return lines[0].totalAmount.total;
  return 0;
};

export const trackingNumber = (order: IOrder): string => {
  if (order.trackingNumber && typeof order.trackingNumber === "string") {
    return order.trackingNumber;
  }
  const lines = toOrderLines(order.orderInfo);
  if (lines[0]?.trackingNumber) return lines[0].trackingNumber;
  return order._id || "N/A";
};

export const ymd = (iso?: string): string => {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (!Number.isFinite(d.getTime())) return iso.slice(0, 10);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso.slice(0, 10);
  }
};

export const formatFullDateTime = (iso?: string): string => {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (!Number.isFinite(d.getTime())) return iso;
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

export const paymentMethodLabel = (order: IOrder): string => {
  const p = order.paymentInfo;
  if (!p) return "Cash on Delivery";
  if (typeof p === "string") {
    if (p === "cash-on" || p === "cod" || p === "cash_on_delivery") return "Cash on Delivery";
    if (p.toLowerCase() === "bkash") return "bKash";
    if (p.toLowerCase() === "nagad") return "Nagad";
    if (p.toLowerCase() === "card" || p.toLowerCase() === "sslcommerz") return "Card / Online Payment";
    return p;
  }
  if (typeof p === "object" && p.method) {
    if (p.method === "cash-on") return "Cash on Delivery";
    return p.method;
  }
  return "Cash on Delivery";
};

export const statusBadgeClass = (label: string): string => {
  switch (label.toLowerCase()) {
    case "delivered":
    case "completed":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200 ring-1 ring-emerald-600/10";
    case "processing":
      return "bg-blue-50 text-blue-700 border border-blue-200 ring-1 ring-blue-600/10";
    case "shipped":
    case "out for delivery":
    case "at local facility":
      return "bg-purple-50 text-purple-700 border border-purple-200 ring-1 ring-purple-600/10";
    case "cancelled":
      return "bg-rose-50 text-rose-700 border border-rose-200 ring-1 ring-rose-600/10";
    case "pending":
    default:
      return "bg-amber-50 text-amber-700 border border-amber-200 ring-1 ring-amber-600/10";
  }
};

export const extractOrderItems = (order: IOrder): ExtractedOrderItem[] => {
  const lines = toOrderLines(order.orderInfo);
  const items: ExtractedOrderItem[] = [];

  lines.forEach((line, lineIdx) => {
    const pop = typeof line.productInfo === "object" ? (line.productInfo as PopulatedProductInfo) : null;
    const pid = typeof line.productInfo === "string" ? line.productInfo : pop?._id || `line-${lineIdx}`;

    if (Array.isArray(line.products) && line.products.length > 0) {
      line.products.forEach((prod: SubProduct, prodIdx: number) => {
        const prodObj = typeof prod.product === "object" ? prod.product : null;
        const prodId = typeof prod.product === "string" ? prod.product : prodObj?._id || `${pid}-${prodIdx}`;
        
        const title =
          prod.name ||
          prodObj?.description?.name ||
          prodObj?.name ||
          pop?.description?.name ||
          pop?.name ||
          "Rong Maya Product";

        const image =
          prodObj?.featuredImg ||
          (Array.isArray(prodObj?.gallery) && prodObj.gallery[0]) ||
          pop?.featuredImg ||
          (Array.isArray(pop?.gallery) && pop.gallery[0]) ||
          "/default_product.jpg";

        const price =
          prod.price ??
          prod.salePrice ??
          line.selectedPrice ??
          prodObj?.productInfo?.salePrice ??
          prodObj?.productInfo?.price ??
          pop?.productInfo?.salePrice ??
          pop?.productInfo?.price ??
          0;

        const quantity = prod.quantity ?? line.quantity ?? 1;
        const subtotal = prod.subtotal ?? price * quantity;

        items.push({
          id: prodId,
          name: title,
          image,
          variant: prod.variant,
          price,
          quantity,
          subtotal,
          sku: prod.sku,
        });
      });
    } else {
      const title = pop?.description?.name || pop?.name || (typeof line.productInfo === "string" && line.productInfo.length < 30 ? line.productInfo : "Rong Maya Product");
      const image = pop?.featuredImg || (Array.isArray(pop?.gallery) && pop.gallery[0]) || "/default_product.jpg";
      const price = line.selectedPrice ?? pop?.productInfo?.salePrice ?? pop?.productInfo?.price ?? (line.totalAmount?.subTotal ? line.totalAmount.subTotal / (line.quantity || 1) : 0);
      const quantity = line.quantity ?? 1;
      const subtotal = line.totalAmount?.total ?? line.totalAmount?.subTotal ?? price * quantity;

      items.push({
        id: pid,
        name: title,
        image,
        price,
        quantity,
        subtotal,
      });
    }
  });

  return items;
};

