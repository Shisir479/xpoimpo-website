declare global {
  interface Window {
    dataLayer: Record<string, unknown>[];
  }
}

export const GTM_ID = 'GTM-T9ZWKX2C';

export const pushToDataLayer = (data: Record<string, unknown>) => {
  if (typeof window !== 'undefined' && window.dataLayer) {
    window.dataLayer.push(data);
  }
};

export const trackPageView = (url: string) => {
  pushToDataLayer({
    event: 'pageview',
    page: url,
  });
};

export const trackEvent = (event: string, data?: Record<string, unknown>) => {
  pushToDataLayer({
    event,
    ...data,
  });
};

// E-commerce Events
export const trackViewItem = (product: {
  item_id: string;
  item_name: string;
  price: number;
  item_category?: string;
  item_brand?: string;
  item_variant?: string;
  affiliation?: string;
  coupon?: string;
  discount?: number;
  index?: number;
  item_list_id?: string;
  item_list_name?: string;
  location_id?: string;
  google_business_vertical?: string;
}) => {
  pushToDataLayer({
    event: 'view_item',
    ecommerce: {
      currency: 'BDT',
      value: product.price,
      items: [{
        ...product,
        quantity: 1,
      }],
    },
  });
};

export const trackAddToCart = (product: {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_category?: string;
  item_brand?: string;
  item_variant?: string;
  affiliation?: string;
  coupon?: string;
  discount?: number;
  index?: number;
  item_list_id?: string;
  item_list_name?: string;
  location_id?: string;
}) => {
  pushToDataLayer({
    event: 'add_to_cart',
    ecommerce: {
      currency: 'BDT',
      value: product.price * product.quantity,
      items: [product],
    },
  });
};

export const trackRemoveFromCart = (product: {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_category?: string;
  item_brand?: string;
  item_variant?: string;
  affiliation?: string;
  coupon?: string;
  discount?: number;
  index?: number;
  item_list_id?: string;
  item_list_name?: string;
  location_id?: string;
}) => {
  pushToDataLayer({
    event: 'remove_from_cart',
    ecommerce: {
      currency: 'BDT',
      value: product.price * product.quantity,
      items: [product],
    },
  });
};

export const trackBeginCheckout = (items: Array<{
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_category?: string;
  item_brand?: string;
  item_variant?: string;
  affiliation?: string;
  coupon?: string;
  discount?: number;
  index?: number;
  item_list_id?: string;
  item_list_name?: string;
  location_id?: string;
}>, value: number, additionalData?: {
  currency?: string;
  coupon?: string;
  payment_type?: string;
  shipping?: number;
  tax?: number;
}) => {
  pushToDataLayer({
    event: 'begin_checkout',
    ecommerce: {
      currency: 'BDT',
      value,
      coupon: additionalData?.coupon,
      payment_type: additionalData?.payment_type,
      shipping: additionalData?.shipping,
      tax: 0,
      items: items.map(item => ({ ...item, discount: 0 })),
    },
  });
};

export const trackPurchase = (transaction: {
  transaction_id: string;
  value: number;
  currency?: string;
  tax?: number;
  shipping?: number;
  coupon?: string;
  affiliation?: string;
  items: Array<{
    item_id: string;
    item_name: string;
    price: number;
    quantity: number;
    item_category?: string;
    item_brand?: string;
    item_variant?: string;
    affiliation?: string;
    coupon?: string;
    discount?: number;
    index?: number;
    item_list_id?: string;
    item_list_name?: string;
    location_id?: string;
  }>;
}) => {
  pushToDataLayer({
    event: 'purchase',
    ecommerce: {
      ...transaction,
      currency: 'BDT',
      tax: 0,
      items: transaction.items.map((item, index) => ({
        ...item,
        index: item.index ?? index,
        affiliation: item.affiliation || transaction.affiliation || 'Milkomart Online Store',
        discount: 0,
      })),
    },
  });
};

export const trackViewItemList = (items: Array<{
  item_id: string;
  item_name: string;
  price: number;
  item_category?: string;
  item_brand?: string;
  item_variant?: string;
  affiliation?: string;
  coupon?: string;
  discount?: number;
  index?: number;
  location_id?: string;
}>, listName: string, listId?: string) => {
  pushToDataLayer({
    event: 'view_item_list',
    ecommerce: {
      item_list_id: listId || listName.toLowerCase().replace(/\s+/g, '_'),
      item_list_name: listName,
      items: items.map((item, index) => ({
        ...item,
        index: item.index ?? index,
        item_list_id: listId || listName.toLowerCase().replace(/\s+/g, '_'),
        item_list_name: listName,
        affiliation: item.affiliation || 'Milkomart Online Store',
        discount: 0,
      })),
    },
  });
};

export const trackSelectItem = (item: {
  item_id: string;
  item_name: string;
  price: number;
  item_list_name?: string;
  item_category?: string;
  item_brand?: string;
  item_variant?: string;
  affiliation?: string;
  coupon?: string;
  discount?: number;
  index?: number;
  item_list_id?: string;
  location_id?: string;
}) => {
  pushToDataLayer({
    event: 'select_item',
    ecommerce: {
      item_list_id: item.item_list_id,
      item_list_name: item.item_list_name,
      items: [{
        ...item,
        affiliation: item.affiliation || 'Milkomart Online Store',
      }],
    },
  });
};

export const trackSearch = (searchTerm: string) => {
  pushToDataLayer({
    event: 'search',
    search_term: searchTerm,
  });
};

export const trackViewCart = (items: Array<{
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_category?: string;
  item_brand?: string;
  item_variant?: string;
  affiliation?: string;
  coupon?: string;
  discount?: number;
  index?: number;
  item_list_id?: string;
  item_list_name?: string;
  location_id?: string;
}>, value: number) => {
  pushToDataLayer({
    event: 'view_cart',
    ecommerce: {
      currency: 'BDT',
      value,
      tax: 0,
      items: items.map((item, index) => ({
        ...item,
        index: item.index ?? index,
        affiliation: item.affiliation || 'Milkomart Online Store',
        item_list_id: 'cart',
        item_list_name: 'Shopping Cart',
        discount: 0,
      })),
    },
  });
};

export const trackAddPaymentInfo = (paymentType: string, value: number, items: Array<{
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_category?: string;
}>) => {
  pushToDataLayer({
    event: 'add_payment_info',
    ecommerce: {
      currency: 'BDT',
      value,
      payment_type: paymentType,
      tax: 0,
      items: items.map(item => ({ ...item, discount: 0 })),
    },
  });
};

export const trackAddShippingInfo = (shippingTier: string, value: number, items: Array<{
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_category?: string;
}>) => {
  pushToDataLayer({
    event: 'add_shipping_info',
    ecommerce: {
      currency: 'BDT',
      value,
      shipping_tier: shippingTier,
      tax: 0,
      items: items.map(item => ({ ...item, discount: 0 })),
    },
  });
};

export const trackAddToWishlist = (item: {
  item_id: string;
  item_name: string;
  price: number;
  item_category?: string;
}) => {
  pushToDataLayer({
    event: 'add_to_wishlist',
    ecommerce: {
      currency: 'BDT',
      value: item.price,
      items: [{ ...item, quantity: 1, discount: 0 }],
    },
  });
};

export const trackSelectPromotion = (promotion: {
  promotion_id: string;
  promotion_name: string;
  creative_name?: string;
  creative_slot?: string;
}) => {
  pushToDataLayer({
    event: 'select_promotion',
    ecommerce: {
      items: [promotion],
    },
  });
};
