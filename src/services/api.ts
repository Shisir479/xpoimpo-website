export const NEXT_PUBLIC_BASE_API = process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";

export async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${NEXT_PUBLIC_BASE_API}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    next: { revalidate: 10 },
    ...options,
  };

  try {
    const res = await fetch(url, defaultOptions);
    if (!res.ok) {
      console.warn(`[fetchApi] API error: ${res.status} for ${url}`);
      return {} as T; // Prevent crashing the whole SSR on 1 failure
    }
    const json = await res.json();
    return json;
  } catch (error) {
    console.error(`[fetchApi] Failed to fetch ${url}`, error);
    return {} as T;
  }
}
