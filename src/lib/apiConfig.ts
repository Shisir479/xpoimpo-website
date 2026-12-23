export const SERVER_API_URL = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BASE_API ||
  "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

/**
 * In the browser, route client-side requests through the same-origin
 * Next.js API proxy (`/api/backend`) to avoid CORS issues, third-party
 * cookie blocking, and mobile ISP blocks against cross-origin *.vercel.app APIs.
 */
export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    return "/api/backend";
  }
  return SERVER_API_URL;
}

