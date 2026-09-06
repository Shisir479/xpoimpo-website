"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  X,
  ShoppingCart,
  Heart,
  LogOut,
  User as UserIcon,
  ChevronDown,
  Phone,
  Store,
  Search,
  Home,
  Tag,
  Flame,
  BookOpen,
  Award,
  Users,
  Star,
} from "lucide-react";

import {
  useGetAllCategoryQuery,
  type RemoteCategory,
} from "@/redux/featured/category/categoryApi";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import Image from "next/image";

import { useAppSelector } from "@/redux/hooks";
import { selectCartItems, selectCartTotalAmount } from "@/redux/featured/cart/cartSlice";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useLogoutMutation } from "@/redux/featured/auth/authApi";
import SmartSearch from "@/components/search/SmartSearch";
import { selectWishlistCount } from "@/redux/featured/wishlist/wishlistSlice";
import { trackViewCart } from "@/utils/gtm";

// ─── Types ───────────────────────────────────────────────────────────────────
type UICategory = { id: string; slug?: string; label: string; image?: string };

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object";
}
function getProp(o: unknown, k: string): unknown {
  return isRecord(o) && k in o ? (o as Record<string, unknown>)[k] : undefined;
}
function getStr(o: unknown, k: string): string | undefined {
  const v = getProp(o, k);
  return typeof v === "string" ? v : undefined;
}

const getLocalCart = () => {
  if (typeof window === "undefined") return [];
  try {
    const cart = JSON.parse(localStorage.getItem("guestCart") || "{}");
    return cart.productInfo || [];
  } catch {
    return [];
  }
};

// ─── Nav Links (Bottom purple bar) ──────────────────────────────────────────
const NAV_LINKS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Flash Sale", href: "/deals", icon: Flame },
  { label: "Brands", href: "/all-product-brand", icon: Award },
  { label: "Sellers", href: "/shops", icon: Users },
  { label: "Todays Deal", href: "/deals", icon: Star },
];

// ─── Component ───────────────────────────────────────────────────────────────
export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [guestCartCount, setGuestCartCount] = useState(0);
  const catDropdownRef = useRef<HTMLDivElement>(null);

  const router = useRouter();
  const { data: settings } = useGetSettingsQuery();
  const currentUser = useAppSelector(selectCurrentUser);
  const [logoutMutation, { isLoading: isLogoutLoading }] = useLogoutMutation();
  const cartItems = useAppSelector(selectCartItems);
  const cartTotalAmount = useAppSelector(selectCartTotalAmount);
  const wishlistCount = useAppSelector(selectWishlistCount);
  const isLoggedIn = Boolean(currentUser?.id);

  useEffect(() => {
    setIsClient(true);
    if (!isLoggedIn) {
      const cart = getLocalCart();
      setGuestCartCount(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        cart.reduce((acc: number, item: any) => acc + (item.quantity || 0), 0)
      );
    }
  }, [isLoggedIn]);

  // Close category dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (catDropdownRef.current && !catDropdownRef.current.contains(e.target as Node)) {
        setIsCatDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isMobileMenuOpen]);

  const { data } = useGetAllCategoryQuery();
  const categories = useMemo<UICategory[]>(() => {
    const raw: RemoteCategory[] = Array.isArray(data) ? data : [];
    return raw.map((c) => {
      const id = String((c._id ?? c.id ?? c.slug ?? "") || "");
      const slug = typeof c.slug === "string" ? c.slug : undefined;
      const label = String(getStr(c, "name") ?? getStr(c, "label") ?? "Category");
      const icon = getProp(c, "icon");
      const iconUrl = isRecord(icon) ? getStr(icon, "url") : undefined;
      const image = iconUrl ?? getStr(c, "image") ?? undefined;
      return { id, slug, label, image };
    });
  }, [data]);

  const handleLogout = async () => {
    try {
      const userId = currentUser?.id ?? "";
      if (userId) await logoutMutation(userId).unwrap();
    } catch {
      // silent
    } finally {
      try {
        localStorage.removeItem("token");
        sessionStorage.removeItem("token");
      } catch {}
      router.replace("/auth/login");
    }
  };

  const handleCartClick = () => {
    const cart = cartItems.length > 0 ? cartItems : getLocalCart();
    const totalValue = cart.reduce(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (acc: number, item: any) => acc + (item.totalAmount || item.unitPrice * item.quantity),
      0
    );
    if (cart.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      trackViewCart(cart.map((item: any) => ({
        item_id: item.productId,
        item_name: item.productName,
        price: item.unitPrice,
        quantity: item.quantity,
      })), totalValue);
    }
    router.push("/dashboard/checkout");
  };

  const displayCartCount = cartItems.length > 0 ? cartItems.length : guestCartCount;
  const displayCartAmount = cartTotalAmount > 0 ? cartTotalAmount : 0;
  const phone = settings?.contactAndSocial?.phone || "+88 01810-185636";

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════════
          TIER 1 ▸ Top Utility Bar (Desktop only)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="hidden md:block w-full bg-gray-100 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-end gap-6 h-9 text-xs text-gray-600">
            {/* Become a Seller */}
            <Link
              href="/shops"
              className="flex items-center gap-1.5 font-semibold text-[#892E99] hover:text-[#6b1f7a] transition-colors group"
            >
              <Store className="w-3.5 h-3.5" />
              Become a Seller !
              <ChevronDown className="w-3 h-3 group-hover:rotate-180 transition-transform duration-200" />
            </Link>

            <span className="text-gray-300">|</span>

            {/* Helpline */}
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-gray-500" />
              <span className="font-medium">
                Helpline:{" "}
                <a
                  href={`tel:${phone}`}
                  className="font-bold text-gray-800 hover:text-[#892E99] transition-colors"
                >
                  {phone}
                </a>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          TIER 2 ▸ Middle Bar — Logo + Search + Login (Desktop)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="hidden md:block w-full bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-6 py-4">
            {/* ── Logo ── */}
            <Link href="/" className="flex-shrink-0 flex items-center gap-3" aria-label="Milko Home">
              {settings?.logo ? (
                <Image
                  src={settings.logo}
                  alt="Milko Logo"
                  width={150}
                  height={50}
                  className="h-12 w-auto object-contain"
                />
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-11 h-11 rounded-xl bg-[#892E99] flex items-center justify-center shadow-md">
                    <span className="text-white font-black text-lg">M</span>
                  </div>
                  <div className="flex flex-col leading-tight">
                    <span className="font-black text-lg text-[#892E99] tracking-wide">Milko</span>
                    <span className="text-[10px] text-gray-500 font-medium tracking-widest uppercase">
                      eCommerce Store
                    </span>
                  </div>
                </div>
              )}
            </Link>

            {/* ── Search Bar ── */}
            <div className="flex-1 max-w-2xl">
              <SmartSearch placeholder="I am shopping for..." />
            </div>

            {/* ── Right Actions ── */}
            <div className="flex items-center gap-4 flex-shrink-0">
              {/* Wishlist */}
              <Link
                href="/wishlist"
                className="relative flex flex-col items-center gap-0.5 text-gray-600 hover:text-[#892E99] transition-colors group"
                title="Wishlist"
              >
                <div className="relative">
                  <Heart className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  {isClient && wishlistCount > 0 && (
                    <span className="absolute -top-2 -right-2 h-4 min-w-4 px-1 rounded-full text-[10px] font-black bg-[#892E99] text-white flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium hidden lg:block">Wishlist</span>
              </Link>

              <div className="h-8 w-px bg-gray-200" />

              {/* User / Login */}
              {isLoggedIn ? (
                <div className="flex items-center gap-3">
                  <Link
                    href="/dashboard"
                    className="flex flex-col items-center gap-0.5 text-gray-600 hover:text-[#892E99] transition-colors group"
                    title="My Account"
                  >
                    <UserIcon className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-medium hidden lg:block">
                      {currentUser?.name?.split(" ")[0] || "Account"}
                    </span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    disabled={isLogoutLoading}
                    className="text-xs font-semibold text-gray-500 hover:text-red-500 transition-colors border border-gray-300 hover:border-red-300 px-3 py-1.5 rounded-lg"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-sm">
                  <UserIcon className="w-6 h-6 text-gray-500" />
                  <div className="flex flex-col text-xs leading-tight">
                    <Link
                      href="/auth/login"
                      className="font-bold text-gray-700 hover:text-[#892E99] transition-colors"
                    >
                      Login
                    </Link>
                    <span className="text-gray-300">|</span>
                    <Link
                      href="/auth/register"
                      className="font-medium text-gray-600 hover:text-[#892E99] transition-colors"
                    >
                      Registration
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          TIER 3 ▸ Bottom Purple Nav Bar (Desktop)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="hidden md:block w-full bg-[#892E99] shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-12">

            {/* ── Categories Dropdown ── */}
            <div ref={catDropdownRef} className="relative h-full">
              <button
                onClick={() => setIsCatDropdownOpen(!isCatDropdownOpen)}
                className="flex items-center gap-2 h-full px-5 font-bold text-white text-sm bg-black/20 hover:bg-black/30 transition-colors border-r border-white/20"
              >
                <span>Categories</span>
                <span className="text-white/70 text-xs font-normal">(See All)</span>
                <ChevronDown
                  className={`w-4 h-4 text-white/80 transition-transform duration-200 ${
                    isCatDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Category Dropdown Panel */}
              {isCatDropdownOpen && (
                <div className="absolute top-full left-0 w-64 bg-white shadow-2xl border border-gray-200 rounded-b-xl z-50 overflow-hidden">
                  <div className="py-2 max-h-80 overflow-y-auto">
                    <Link
                      href="/product-listing"
                      onClick={() => setIsCatDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#892E99] hover:bg-purple-50 transition-colors"
                    >
                      All Products
                    </Link>
                    <div className="border-t border-gray-100 my-1" />
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category?slug=${cat.slug ?? cat.id}`}
                        onClick={() => setIsCatDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-purple-50 hover:text-[#892E99] transition-colors"
                      >
                        {cat.image ? (
                          <Image src={cat.image} alt={cat.label} width={20} height={20} className="w-5 h-5 object-cover rounded" unoptimized />
                        ) : (
                          <div className="w-5 h-5 rounded bg-purple-100 flex items-center justify-center">
                            <Tag className="w-3 h-3 text-[#892E99]" />
                          </div>
                        )}
                        {cat.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Nav Links ── */}
            <nav className="flex items-center h-full flex-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="flex items-center h-full px-4 text-sm font-medium text-white/90 hover:text-white hover:bg-white/15 transition-colors border-r border-white/10 whitespace-nowrap"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* ── Cart Total ── */}
            <button
              onClick={handleCartClick}
              className="flex items-center gap-2.5 ml-auto px-5 h-full text-white hover:bg-white/15 transition-colors border-l border-white/20"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5" />
                {isClient && displayCartCount > 0 && (
                  <span className="absolute -top-2 -right-2 h-4 min-w-4 px-1 rounded-full text-[10px] font-black bg-white text-[#892E99] flex items-center justify-center">
                    {displayCartCount}
                  </span>
                )}
              </div>
              <div className="text-sm font-bold whitespace-nowrap">
                ৳{displayCartAmount.toFixed(2)}{" "}
                <span className="font-normal text-white/80 text-xs">
                  ({displayCartCount} {displayCartCount === 1 ? "Item" : "Items"})
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          MOBILE HEADER (< md breakpoint)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="md:hidden sticky top-0 z-50 shadow-lg">
        {/* Mobile Top Bar */}
        <div className="bg-[#892E99] text-white">
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              {/* Left: Hamburger + Logo */}
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="p-2 rounded-lg bg-white/15 hover:bg-white/25 transition-colors"
                  aria-label="Open menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <Link href="/" aria-label="Milko Home">
                  {settings?.logo ? (
                    <Image
                      src={settings.logo}
                      alt="Milko Logo"
                      width={90}
                      height={32}
                      className="h-8 w-auto object-contain brightness-0 invert"
                    />
                  ) : (
                    <span className="font-black text-xl tracking-wide">
                      Milko<span className="text-yellow-300">.</span>
                    </span>
                  )}
                </Link>
              </div>

              {/* Right: Wishlist + Cart + User */}
              <div className="flex items-center gap-1.5">
                {/* Wishlist */}
                <Link
                  href="/wishlist"
                  className="relative p-2 rounded-lg bg-white/15 hover:bg-white/25 transition-colors"
                  aria-label="Wishlist"
                >
                  <Heart className="w-5 h-5" />
                  {isClient && wishlistCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full text-[10px] font-black bg-yellow-400 text-[#892E99] flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                {/* Cart */}
                <button
                  onClick={handleCartClick}
                  className="relative p-2 rounded-lg bg-white/15 hover:bg-white/25 transition-colors"
                  aria-label="Cart"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {isClient && displayCartCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full text-[10px] font-black bg-yellow-400 text-[#892E99] flex items-center justify-center">
                      {displayCartCount}
                    </span>
                  )}
                </button>

                {/* User */}
                {isLoggedIn ? (
                  <button
                    onClick={handleLogout}
                    disabled={isLogoutLoading}
                    className="p-2 rounded-lg bg-red-500 hover:bg-red-600 transition-colors"
                    aria-label="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                ) : (
                  <Link
                    href="/auth/login"
                    className="p-2 rounded-lg bg-white text-[#892E99] hover:bg-gray-100 transition-colors"
                    aria-label="Login"
                  >
                    <UserIcon className="w-5 h-5" />
                  </Link>
                )}
              </div>
            </div>

            {/* Mobile Search Bar */}
            <div className="mt-2.5">
              <SmartSearch
                placeholder="Search products, brands..."
                onSearch={(q) => router.push(`/product-listing?search=${encodeURIComponent(q)}`)}
              />
            </div>
          </div>
        </div>

        {/* Mobile Quick Nav (horizontal scroll) */}
        <div className="bg-white border-b border-gray-200 overflow-x-auto no-scrollbar">
          <div className="flex items-center px-3 py-2 gap-4 min-w-max">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-xs font-semibold text-gray-600 hover:text-[#892E99] transition-colors whitespace-nowrap py-1"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          MOBILE SLIDE-OUT MENU
      ═══════════════════════════════════════════════════════════════ */}
      {/* Overlay */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={`md:hidden fixed top-0 left-0 h-full w-80 max-w-[90vw] bg-white z-[70] shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="bg-[#892E99] px-5 py-4 flex items-center justify-between flex-shrink-0">
          <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>
            {settings?.logo ? (
              <Image
                src={settings.logo}
                alt="Milko Logo"
                width={100}
                height={36}
                className="h-9 w-auto object-contain brightness-0 invert"
              />
            ) : (
              <span className="font-black text-xl text-white tracking-wide">
                Milko<span className="text-yellow-300">.</span>
              </span>
            )}
          </Link>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto">
          {/* User section */}
          <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#892E99]/10 border-2 border-[#892E99]/30 flex items-center justify-center">
                  <UserIcon className="w-5 h-5 text-[#892E99]" />
                </div>
                <div>
                  <p className="font-bold text-sm text-gray-800">{currentUser?.name}</p>
                  <Link
                    href="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-xs text-[#892E99] font-medium"
                  >
                    View Dashboard →
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex gap-3">
                <Link
                  href="/auth/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 text-sm font-bold text-white bg-[#892E99] rounded-xl hover:bg-[#6b1f7a] transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 text-sm font-bold text-[#892E99] border-2 border-[#892E99] rounded-xl hover:bg-purple-50 transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Main Navigation */}
          <nav className="px-4 py-3">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-2">Navigation</p>
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-[#892E99] transition-colors mb-0.5"
                >
                  <Icon className="w-4 h-4 text-[#892E99]" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Categories */}
          <div className="px-4 py-3 border-t border-gray-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-2">Categories</p>
            <Link
              href="/product-listing"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold text-[#892E99] hover:bg-purple-50 transition-colors mb-0.5"
            >
              <Tag className="w-4 h-4" />
              All Products
            </Link>
            {categories.slice(0, 10).map((cat) => (
              <Link
                key={cat.id}
                href={`/category?slug=${cat.slug ?? cat.id}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-purple-50 hover:text-[#892E99] transition-colors mb-0.5"
              >
                {cat.image ? (
                  <Image src={cat.image} alt={cat.label} width={18} height={18} className="w-4.5 h-4.5 object-cover rounded" unoptimized />
                ) : (
                  <div className="w-4 h-4 rounded bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <Tag className="w-2.5 h-2.5 text-[#892E99]" />
                  </div>
                )}
                {cat.label}
              </Link>
            ))}
          </div>

          {/* Extra Links */}
          <div className="px-4 py-3 border-t border-gray-100">
            <Link
              href="/shops"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-[#892E99] transition-colors"
            >
              <Store className="w-4 h-4 text-[#892E99]" />
              Become a Seller
            </Link>
            <a
              href={`tel:${phone}`}
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-[#892E99] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#892E99]" />
              {phone}
            </a>
          </div>
        </div>

        {/* Drawer Footer (Logout if logged in) */}
        {isLoggedIn && (
          <div className="flex-shrink-0 px-5 py-4 border-t border-gray-200">
            <button
              onClick={() => { setIsMobileMenuOpen(false); handleLogout(); }}
              disabled={isLogoutLoading}
              className="flex items-center justify-center gap-2 w-full py-3 text-sm font-bold text-red-600 border-2 border-red-200 rounded-xl hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        )}
      </div>
    </>
  );
}
