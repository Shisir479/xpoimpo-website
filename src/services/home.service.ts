import { fetchApi } from './api';

export const HomeService = {
  getSettings: async () => {
    try {
      const res = await fetchApi<{ data: any }>('/settings');
      return res?.data ?? {};
    } catch { return {}; }
  },

  getCategories: async () => {
    try {
      const res = await fetchApi<{ data: any[] }>('/category');
      const data = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
      return data;
    } catch { return []; }
  },

  getAllProductsLimited: async (limit = 30) => {
    try {
      const res = await fetchApi<{ data: any[] }>(`/product?limit=${limit}&sort=sortOrder`);
      return res?.data ?? [];
    } catch { return []; }
  },

  getFeaturedProducts: async (limit = 30) => {
    try {
      const res = await fetchApi<{ data: any[] }>(`/product?limit=${limit}&sort=sortOrder&isFeatured=true`);
      return res?.data ?? [];
    } catch { return []; }
  },

  getTopReviewed: async () => {
    try {
      const res = await fetchApi<{ data: any[] }>('/product?isTopProduct=true&sort=sortOrder');
      return (res?.data ?? []).slice(0, 10);
    } catch { return []; }
  },

  getShops: async (limit = 30) => {
    try {
      const res = await fetchApi<{ data: any[] }>(`/shop?limit=${limit}`);
      return Array.isArray(res?.data) ? res.data : [];
    } catch { return []; }
  },

  getRfqs: async (limit = 6) => {
    try {
      const res = await fetchApi<{ data: any[] }>('/rfq');
      const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
      return list.filter((r: any) => !r.targetShopId && !r.targetProductId).slice(0, limit);
    } catch { return []; }
  },
};
