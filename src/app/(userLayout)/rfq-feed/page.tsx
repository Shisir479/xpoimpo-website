import { cookies } from "next/headers";
import { getServerSession } from "next-auth";
import type { Metadata } from "next";
import { authOptions } from "@/lib/authOptions";
import RfqFeedClient from "@/components/rfq/RfqFeedClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "RFQ News Feed | Xpoimpo",
  description:
    "Browse active wholesale buying requests (RFQs) from global buyers and submit direct quotations on Xpoimpo.",
};

export default async function RFQFeedPage() {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";

  let initialRfqs: any[] = [];
  let initialHasSsr = false;

  try {
    const session = await getServerSession(authOptions);
    const cookieStore = await cookies();
    const cookieToken = cookieStore.get("accessToken")?.value;
    const token =
      (session as any)?.accessToken ||
      (session as any)?.user?.accessToken ||
      cookieToken ||
      "";

    const userId =
      (session?.user as any)?._id || (session?.user as any)?.id || "";
    const userRole = ((session?.user as any)?.role || "customer").toLowerCase();
    const isVendor = userRole === "vendor" || userRole === "seller";
    const isAdmin = userRole === "admin" || userRole === "super-admin";

    const res = await fetch(`${baseUrl}/rfq`, {
      cache: "no-store",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (res.ok) {
      const json = await res.json();
      const list = Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json)
        ? json
        : [];

      const generalRfqs = list.filter(
        (r: any) => !r.targetShopId && !r.targetProductId
      );

      if (!isVendor && !isAdmin) {
        initialRfqs = userId
          ? generalRfqs.filter(
              (r: any) =>
                String(r.buyerId?._id || r.buyerId) === String(userId)
            )
          : [];
      } else {
        initialRfqs = generalRfqs;
      }
      initialHasSsr = true;
    }
  } catch (err) {
    console.error("[RFQFeedPage SSR] Failed to fetch RFQs:", err);
  }

  return (
    <RfqFeedClient initialRfqs={initialRfqs} initialHasSsr={initialHasSsr} />
  );
}
