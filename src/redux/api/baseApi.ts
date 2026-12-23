import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getApiBaseUrl } from "@/lib/apiConfig";

const baseURL = getApiBaseUrl();

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: fetchBaseQuery({
    baseUrl: baseURL,
    credentials: "include",
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as any;
      let token = state?.auth?.token;
      if (!token && typeof window !== "undefined") {
        token =
          localStorage.getItem("token") || sessionStorage.getItem("token");
      }
      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [
    "Product",
    "Category",
    "Brand",
    "Customer",
    "User",
    "Slide",
    "Order",
    "Settings",
  ] as const,
  endpoints: () => ({}),
});
