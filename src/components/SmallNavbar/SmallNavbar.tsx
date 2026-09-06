import type React from "react";
import Link from "next/link";
import { Home, Search, Heart, ShoppingCart, User } from "lucide-react";

export default function SmallNavbar() {
  return (
    <nav className="bg-white/95 backdrop-blur-md border-t border-gray-100 px-4 py-2 fixed bottom-0 w-full z-50 shadow-lg">
      <div className="flex items-center justify-around max-w-md mx-auto">
        <NavItem icon={Home} label="Home" href="/" />
        <NavItem icon={Search} label="Search" href="/product-listing" />
        <NavItem icon={Heart} label="Wishlist" href="/dashboard/wishlistItems" />
        <NavItem icon={ShoppingCart} label="Cart" href="/dashboard/checkout" />
        <NavItem icon={User} label="My Account" href="/dashboard" isActive />
      </div>
    </nav>
  );
}

interface NavItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
  isActive?: boolean;
}

function NavItem({ icon: Icon, label, href, isActive = false }: NavItemProps) {
  return (
    <Link href={href} className="flex flex-col items-center justify-center min-w-0">
      <div
        className={`flex flex-col items-center justify-center gap-1 py-1.5 px-3 transition-colors ${
          isActive ? "text-[#85e449] font-bold" : "text-[#1b263b] hover:text-[#85e449]"
        }`}
      >
        <Icon className="w-5 h-5" />
        <span className="text-[10px] font-medium">{label}</span>
      </div>
    </Link>
  );
}
