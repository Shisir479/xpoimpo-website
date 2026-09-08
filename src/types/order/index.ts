// src/types/order/index.ts

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "at-local-facility"
  | "out-for-delivery"
  | "completed"
  | "delivered"
  | "cancelled";

export type ShippingType = "amount" | "percentage" | "free";

export interface ShippingInfo {
  name: string;
  type: ShippingType;
}

export interface LineTotals {
  subTotal: number;
  tax: number;
  shipping: ShippingInfo;
  discount: number;
  total: number;
}

export interface SubProduct {
  product?: string | {
    _id?: string;
    featuredImg?: string;
    gallery?: string[];
    name?: string;
    description?: { name?: string; description?: string };
    productInfo?: { price?: number; salePrice?: number };
  };
  shop?: string;
  name?: string;
  sku?: string;
  price?: number;
  salePrice?: number;
  retailPrice?: number;
  wholeSalePrice?: number;
  quantity?: number;
  variant?: string;
  subtotal?: number;
}

export interface PopulatedProductInfo {
  _id?: string;
  featuredImg?: string;
  gallery?: string[];
  name?: string;
  description?: { name?: string; description?: string };
  productInfo?: { price?: number; salePrice?: number };
}

export interface OrderLine {
  _id?: string;
  orderBy?: string; // user id
  shopInfo?: string; // shop id
  productInfo?: string | PopulatedProductInfo; // product id or object
  trackingNumber?: string;
  status?: OrderStatus | string;
  isCancelled?: boolean;
  quantity?: number;
  selectedPrice?: number;
  totalAmount?: LineTotals;
  streetAddress?: string;
  products?: SubProduct[];
  commission?: any;
}

// NOTE: API may return single object or array
export type OrderInfo = OrderLine | OrderLine[];

export interface CustomerInfo {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
}

export type CashOn = "cash-on";

export interface PaymentInfo {
  method?: string;
  cardNumber?: string;
  cvc?: string;
  expireDate?: string;
  nameOnCard?: string;
}

export interface IOrder {
  _id: string;
  trackingNumber?: string;
  status?: OrderStatus | string;
  orderBy?: string | {
    _id: string;
    name?: string;
    email?: string;
    phone?: string;
    avatar?: string;
  };
  userRole?: string;
  isCancelled?: boolean;
  totalQuantity?: number;
  orderInfo: OrderInfo;
  customerInfo?: CustomerInfo | string;
  paymentInfo?: PaymentInfo | CashOn | string;
  paymentStatus?: string;
  totalAmount: number | LineTotals;
  orderNote?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface IOrdersState {
  orders: IOrder[];
  singleOrder: IOrder | null;
}

/** ---------- Client → create payload ---------- */
export interface CreateOrderInput {
  orderInfo: OrderLine[];
  customerInfo: CustomerInfo;
  paymentInfo?: PaymentInfo | CashOn | string;
  totalAmount: number;
}

