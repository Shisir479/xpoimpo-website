"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { Home, Layers, Package, Store, User } from "lucide-react";
import { ReactNode } from "react";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";

type NavKey = "home" | "categories" | "products" | "suppliers" | "account";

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
      { key: "home", label: "Home", icon: <Home size={18} />, href: "/" },
      { key: "categories", label: "Categories", icon: <Layers size={18} />, href: "/category" },
      { key: "products", label: "Products", icon: <Package size={18} />, href: "/product-listing" },
      { key: "suppliers", label: "Suppliers", icon: <Store size={18} />, href: "/shops" },
      {
        key: "account",
        label: isLoggedIn ? "Account" : "Sign In",
        icon: <User size={18} />,
        href: accountHref,
      },
    ],
    [isLoggedIn, accountHref]
  );

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-lg lg:hidden">
      <ul className="grid grid-cols-5">
        {items.map((it) => {
          const isActive =
            it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
          return (
            <li key={it.key}>
              <Link
                href={it.href}
                className={`flex flex-col items-center justify-center py-2.5 transition-colors ${
                  isActive
                    ? "text-[#eb1c24]"
                    : "text-gray-700 hover:text-[#eb1c24]"
                }`}
              >
                {it.icon}
                <span className="text-[11px] font-semibold mt-1">{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}