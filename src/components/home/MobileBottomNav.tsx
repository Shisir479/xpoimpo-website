"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Home, Layers, ShoppingCart, User, X, Heart } from "lucide-react";
import { ReactNode } from "react";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";

type NavKey = "home" | "categories" | "wishlist" | "cart" | "account";

type NavItem = {
  key: NavKey;
  label: string;
  icon: ReactNode;
  href?: string;
  onClick?: () => void;
};

export default function MobileBottomNav() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);

  const isLoggedIn = Boolean(
    currentUser?.id ||
    currentUser?._id ||
    session?.user?.id ||
    (session?.user as any)?._id ||
    session?.user?.email
  );

  const accountHref = isLoggedIn ? "/dashboard/user-dashboard" : "/auth/login";

  const items: NavItem[] = useMemo(
    () => [
      { key: "home", label: "Home", icon: <Home size={18} />, href: "/" },
      { 
        key: "categories", 
        label: "Categories", 
        icon: <Layers size={18} />, 
        onClick: () => setDrawerOpen(true) 
      },
      { key: "wishlist", label: "Wishlist", icon: <Heart size={18} />, href: "/wishlist" },
      { key: "cart", label: "Cart", icon: <ShoppingCart size={18} />, href: "/dashboard/checkout" },
      { 
        key: "account", 
        label: isLoggedIn ? "Account" : "Login", 
        icon: <User size={18} />, 
        href: accountHref
      },
    ],
    [isLoggedIn, accountHref]
  );

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <>
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-100 shadow-lg lg:hidden">
        <ul className="grid grid-cols-5">
          {items.map((it) =>
            it.href ? (
              <li key={it.key}>
                <Link href={it.href} className="flex flex-col items-center justify-center py-2.5 text-[#1b263b] hover:text-[#85e449] transition-colors">
                  {it.icon}
                  <span className="text-[11px] font-semibold mt-1">{it.label}</span>
                </Link>
              </li>
            ) : (
              <li key={it.key}>
                <button
                  type="button"
                  onClick={it.onClick}
                  className="w-full flex flex-col items-center justify-center py-2.5 text-[#1b263b] hover:text-[#85e449] transition-colors"
                >
                  {it.icon}
                  <span className="text-[11px] font-semibold mt-1">{it.label}</span>
                </button>
              </li>
            )
          )}
        </ul>
      </nav>

      {/* Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={closeDrawer}
          />
          
          {/* Drawer Content */}
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Menu</h3>
              <button 
                onClick={closeDrawer}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-2">
              <Link href="/product-listing" className="block p-3 hover:bg-gray-100 rounded" onClick={closeDrawer}>
                All Products
              </Link>
              <Link href="/product-listing" className="block p-3 hover:bg-gray-100 rounded" onClick={closeDrawer}>
                All Categories
              </Link>
              <Link href="/wishlist" className="block p-3 hover:bg-gray-100 rounded flex items-center justify-between" onClick={closeDrawer}>
                <span>Wishlist</span>
              </Link>
              <Link href="/about" className="block p-3 hover:bg-gray-100 rounded" onClick={closeDrawer}>
                About Us
              </Link>
              <Link href="/contact-us" className="block p-3 hover:bg-gray-100 rounded" onClick={closeDrawer}>
                Contact
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}