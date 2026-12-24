"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { Home, Headphones, User } from "lucide-react";
import { ReactNode } from "react";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";

type NavKey = "home" | "support" | "account";

type NavItem = {
  key: NavKey;
  label: string;
  icon: ReactNode;
  href: string;
};

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);

  const activeUser = currentUser || session?.user;
  const isLoggedIn = Boolean(
    currentUser?.id ||
    currentUser?._id ||
    session?.user?.id ||
    (session?.user as any)?._id ||
    session?.user?.email
  );

  const userRole = String(
    (activeUser as any)?.role || (session?.user as any)?.role || "customer"
  ).toLowerCase();

  const accountHref = !isLoggedIn
    ? "/auth/login"
    : userRole === "vendor" || userRole === "seller"
    ? "/dashboard/vendor-dashboard"
    : "/dashboard/buyer-dashboard";

  const items: NavItem[] = useMemo(
    () => [
      { key: "home", label: "Home", icon: <Home size={20} />, href: "/" },
      { key: "support", label: "Support", icon: <Headphones size={20} />, href: "/contact-us" },
      {
        key: "account",
        label: isLoggedIn ? "Account" : "Sign In",
        icon: <User size={20} />,
        href: accountHref,
      },
    ],
    [isLoggedIn, accountHref]
  );

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] lg:hidden">
      <ul className="grid grid-cols-3">
        {items.map((it) => {
          const isActive =
            it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
          return (
            <li key={it.key}>
              <Link
                href={it.href}
                aria-label={it.label}
                className={`flex flex-col items-center justify-center py-3 transition-colors ${
                  isActive
                    ? "text-[#eb1c24]"
                    : "text-gray-700 hover:text-[#eb1c24]"
                }`}
              >
                {it.icon}
                <span className="text-[10px] font-semibold mt-1">{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}