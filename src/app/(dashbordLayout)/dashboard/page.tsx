"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);

  const isAuthenticated = Boolean(
    session?.user ||
    currentUser?.id ||
    currentUser?._id
  );

  useEffect(() => {
    // Wait until NextAuth finishes checking session
    if (status === "loading") return;

    if (!isAuthenticated) {
      router.replace("/auth/login");
    } else {
      const role = (currentUser?.role || (session?.user as any)?.role || "").toLowerCase();
      if (role === "vendor" || role === "seller") {
        router.replace("/dashboard/vendor-dashboard");
      } else {
        router.replace("/dashboard/buyer-dashboard");
      }
    }
  }, [status, isAuthenticated, router]);

  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
      <Loader2 className="w-8 h-8 animate-spin text-[#eb1c24]" />
      <p className="text-sm text-gray-500 font-medium">Loading your dashboard...</p>
    </div>
  );
}