"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import {
  Menu,
  X,
  ShoppingCart,
  Heart,
  LogOut,
  User as UserIcon,
  ChevronDown,
  Phone,
  Mail,
  Tag,
  Package,
  LayoutDashboard,
  Truck,
  Search,
} from "lucide-react";
import { useSession, signOut } from "next-auth/react";

import {
  useGetAllCategoryQuery,
  type RemoteCategory,
} from "@/redux/featured/category/categoryApi";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  selectCartItems,
  selectCartTotalAmount,
} from "@/redux/featured/cart/cartSlice";
import { logoutUser, selectCurrentUser } from "@/redux/featured/auth/authSlice";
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

// ─── Main Navbar Component ──────────────────────────────────────────────────
export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileCatOpen, setIsMobileCatOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState(false);
  const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
  const [isPagesDropdownOpen, setIsPagesDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isTier2UserDropdownOpen, setIsTier2UserDropdownOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [guestCartCount, setGuestCartCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 240);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const catDropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const tier2UserDropdownRef = useRef<HTMLDivElement>(null);

  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { data: settings } = useGetSettingsQuery();
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const [logoutMutation, { isLoading: isLogoutLoading }] = useLogoutMutation();
  const cartItems = useAppSelector(selectCartItems);
  const cartTotalAmount = useAppSelector(selectCartTotalAmount);
  const wishlistCount = useAppSelector(selectWishlistCount);

  const activeUser = currentUser || session?.user;
  const isLoggedIn = Boolean(
    currentUser?.id ||
    currentUser?._id ||
    session?.user?.id ||
    (session?.user as any)?._id ||
    session?.user?.email
  );

  const userName = activeUser?.name || session?.user?.name || "User";
  const userEmail = activeUser?.email || session?.user?.email || "";
  const userRole = (activeUser as any)?.role || (session?.user as any)?.role || "customer";
  const userInitials = (userName || "U")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "U";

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

  // Close dropdowns on route change
  useEffect(() => {
    setIsUserDropdownOpen(false);
    setIsTier2UserDropdownOpen(false);
    setIsMobileMenuOpen(false);
    setIsCatDropdownOpen(false);
    setIsShopDropdownOpen(false);
    setIsPagesDropdownOpen(false);
  }, [pathname]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        catDropdownRef.current &&
        !catDropdownRef.current.contains(e.target as Node)
      ) {
        setIsCatDropdownOpen(false);
      }
      if (
        userDropdownRef.current &&
        !userDropdownRef.current.contains(e.target as Node)
      ) {
        setIsUserDropdownOpen(false);
      }
      if (
        tier2UserDropdownRef.current &&
        !tier2UserDropdownRef.current.contains(e.target as Node)
      ) {
        setIsTier2UserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const { data: categoryData } = useGetAllCategoryQuery();
  const categories = useMemo<UICategory[]>(() => {
    const raw: RemoteCategory[] = Array.isArray(categoryData)
      ? categoryData
      : [];
    return raw.map((c) => {
      const id = String((c._id ?? c.id ?? c.slug ?? "") || "");
      const slug = typeof c.slug === "string" ? c.slug : undefined;
      const label = String(
        getStr(c, "name") ?? getStr(c, "label") ?? "Category"
      );
      const icon = getProp(c, "icon");
      const iconUrl = isRecord(icon) ? getStr(icon, "url") : undefined;
      const image = iconUrl ?? getStr(c, "image") ?? undefined;
      return { id, slug, label, image };
    });
  }, [categoryData]);

  const handleLogout = async () => {
    try {
      const userId =
        (currentUser?._id as string) ||
        (currentUser?.id as string) ||
        (session?.user?.id as string) ||
        ((session?.user as any)?._id as string);
      if (userId) await logoutMutation(userId).unwrap();
    } catch {
      // silent
    } finally {
      try {
        localStorage.removeItem("token");
        sessionStorage.removeItem("token");
      } catch {}
      dispatch(logoutUser());
      await signOut({ callbackUrl: "/auth/login" });
    }
  };

  const handleCartClick = () => {
    const cart = cartItems.length > 0 ? cartItems : getLocalCart();
    const totalValue = cart.reduce(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (acc: number, item: any) =>
        acc + (item.totalAmount || item.unitPrice * item.quantity),
      0
    );
    if (cart.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      trackViewCart(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        cart.map((item: any) => ({
          item_id: item.productId,
          item_name: item.productName,
          price: item.unitPrice,
          quantity: item.quantity,
        })),
        totalValue
      );
    }
    router.push("/dashboard/checkout");
  };

  const displayCartCount =
    cartItems.length > 0 ? cartItems.length : guestCartCount;
  const displayCartAmount = cartTotalAmount > 0 ? cartTotalAmount : 0;

  // Contact Info
  const phone = settings?.contactAndSocial?.phone || "";
  const email = settings?.contactAndSocial?.email || "";

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════════
          TIER 1 ▸ Top Bar (Call Us, Email, Quality Tag) - Responsive
      ═══════════════════════════════════════════════════════════════ */}


      {/* ═══════════════════════════════════════════════════════════════
          STICKY HEADER (Tier 2 & Tier 3 stick to top of page on scroll)
      ═══════════════════════════════════════════════════════════════ */}
      <header
        className={
          scrolled
            ? "fixed top-0 left-0 right-0 z-50 w-full bg-white shadow-md select-none animate-in slide-in-from-top duration-300 ease-out"
            : "relative z-50 w-full bg-white shadow-xs select-none"
        }
      >
        {/* ═══════════════════════════════════════════════════════════════
            TIER 1 ▸ Top Utility Bar
        ═══════════════════════════════════════════════════════════════ */}
        <div
          className={
            scrolled
              ? "hidden"
              : "hidden lg:block w-full bg-gray-50 border-b border-gray-100 text-xs font-medium text-gray-600"
          }
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between">
            <span>Global B2B Wholesale &amp; Direct Sourcing Marketplace</span>
            <div className="flex items-center gap-5">
              <Link href="/pricing" className="hover:text-[#eb1c24] transition">
                Supplier Plans
              </Link>
              <Link href="/post-rfq" className="hover:text-[#eb1c24] transition">
                Post Buying Request
              </Link>
              <Link href="/shops" className="hover:text-[#eb1c24] transition">
                Verified Suppliers
              </Link>
            </div>
          </div>
        </div>
        {/* ═══════════════════════════════════════════════════════════════
            TIER 2 ▸ Top White Nav Bar (Logo + Links + Sign In)
        ═══════════════════════════════════════════════════════════════ */}
        <div className="w-full bg-white border-b border-gray-100 py-2 lg:py-0.5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              {/* ── Left: Hamburger (< lg) + Logo (centered on mobile) ── */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-1.5 text-gray-700 hover:text-[#eb1c24] rounded-md transition-colors shrink-0"
                aria-label="Open Mobile Menu"
              >
                <Menu className="w-7 h-7" />
              </button>

              <div className="flex-1 lg:flex-initial flex items-center justify-center lg:justify-start">
              <Link href="/" className="flex items-center gap-1.5 group shrink-0" aria-label="Home">
                {settings?.logo ? (
                  <Image
                    src={settings.logo}
                    alt="Logo"
                    width={200}
                    height={160}
                    className="h-14 sm:h-16 md:h-20 w-auto object-contain"
                    priority
                  />
                ) : (
                  <span className="text-xl sm:text-3xl lg:text-[34px] font-black tracking-tight text-red-600 font-sans">
                    Xpoimpo
                  </span>
                )}
              </Link>
            </div>

            {/* ── Center: Search Bar (≥ lg) ── */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const input = (e.currentTarget.elements.namedItem("q") as HTMLInputElement)?.value?.trim();
                router.push(input ? `/product-listing?search=${encodeURIComponent(input)}` : "/product-listing");
              }}
              className="hidden lg:flex flex-1 max-w-2xl items-center border border-gray-300 rounded-sm overflow-hidden bg-white focus-within:border-[#eb1c24]"
            >
              <input
                name="q"
                type="text"
                placeholder="Search by SKU, product, or supplier..."
                className="w-full px-4 py-2.5 text-sm text-gray-800 outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#eb1c24] hover:bg-[#c71118] text-white transition cursor-pointer"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>
            </form>

              {/* Become A Vendor */}


            {/* ── Right: B2B Sourcing Hub & Account ── */}
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Tier 2 Profile Dropdown (Medium & Large screens) */}
              {isLoggedIn ? (
                <div ref={tier2UserDropdownRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setIsTier2UserDropdownOpen(!isTier2UserDropdownOpen)}
                    className="flex items-center gap-2 py-1 px-2.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer group border border-gray-200"
                    aria-label="User profile dropdown"
                  >
                    <div className="w-7 h-7 rounded-full bg-red-100 text-[#eb1c24] flex items-center justify-center font-bold text-xs">
                      {userInitials}
                    </div>
                    <span className="hidden xl:inline text-xs font-bold text-gray-800 group-hover:text-[#eb1c24] transition-colors max-w-[85px] truncate">
                      {userName.split(" ")[0]}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-gray-400 group-hover:text-[#eb1c24] transition-transform duration-200 ${
                        isTier2UserDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isTier2UserDropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-100 rounded-xl shadow-2xl z-50 py-2 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-4 py-2.5 border-b border-gray-100">
                        <p className="text-xs font-bold text-gray-900 truncate">{userName}</p>
                        <p className="text-[11px] text-gray-500 truncate">{userEmail}</p>
                      </div>
                      <div className="py-1">
                        {(userRole === "vendor" || userRole === "seller") ? (
                          <Link
                            href="/dashboard/vendor-dashboard"
                            onClick={() => setIsTier2UserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-[#eb1c24] bg-red-50/60 hover:bg-red-50 transition-colors"
                          >
                            <LayoutDashboard className="w-3.5 h-3.5 text-[#eb1c24]" />
                            👑 Merchant / Vendor Dashboard
                          </Link>
                        ) : (userRole === "admin" || userRole === "super-admin") ? (
                          <a
                            href="http://localhost:3001/admin"
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 transition-colors"
                          >
                            <LayoutDashboard className="w-3.5 h-3.5 text-red-600" />
                            ⚙️ Super Admin Panel
                          </a>
                        ) : (
                          <Link
                            href="/dashboard/buyer-dashboard"
                            onClick={() => setIsTier2UserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                          >
                            <LayoutDashboard className="w-3.5 h-3.5 text-gray-500" />
                            My Dashboard
                          </Link>
                        )}
                        <Link
                          href="/dashboard/profile"
                          onClick={() => setIsTier2UserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                        >
                          <UserIcon className="w-3.5 h-3.5 text-gray-500" />
                          My Profile
                        </Link>
                        {currentUser?.role !== "vendor" && (
                          <Link
                            href="/rfq-feed"
                            onClick={() => setIsTier2UserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                          >
                            <Package className="w-3.5 h-3.5 text-gray-500" />
                            My Buying Requests (RFQ)
                          </Link>
                        )}
                      </div>
                      <div className="border-t border-gray-100 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsTier2UserDropdownOpen(false);
                            handleLogout();
                          }}
                          disabled={isLogoutLoading}
                          className="flex items-center gap-2.5 w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMobileSearchOpen((p) => !p)}
                    className="lg:hidden p-1.5 text-gray-700 hover:text-[#eb1c24] transition-colors cursor-pointer"
                    aria-label="Toggle Search"
                  >
                    {isMobileSearchOpen ? <X className="w-6 h-6" /> : <Search className="w-6 h-6" />}
                  </button>
                  <Link
                    href="/auth/login"
                    className="flex items-center gap-1.5 px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold transition-colors border text-gray-700 hover:text-[#eb1c24] hover:bg-gray-50 border-gray-200"
                  >
                    <UserIcon className="w-5 h-5 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Sign In</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Expandable Search Bar */}
        {isMobileSearchOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 px-4 py-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const input = (e.currentTarget.elements.namedItem("mq") as HTMLInputElement)?.value?.trim();
                setIsMobileSearchOpen(false);
                router.push(input ? `/product-listing?search=${encodeURIComponent(input)}` : "/product-listing");
              }}
              className="flex items-center border border-gray-300 rounded-sm overflow-hidden bg-white focus-within:border-[#eb1c24]"
            >
              <input
                name="mq"
                type="text"
                autoFocus
                placeholder="Search by SKU, product, or supplier..."
                className="w-full px-3 py-2 text-xs text-gray-800 outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#eb1c24] hover:bg-[#c71118] text-white transition cursor-pointer"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>

        {/* ═══════════════════════════════════════════════════════════════
            TIER 3 ▸ Dark Navigation Bar (Menu Links + Submit RFQ CTA)
        ═══════════════════════════════════════════════════════════════ */}
        <div className="hidden lg:block w-full bg-[#111827] text-white shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-7 text-sm font-semibold h-full">
              <Link
                href="/product-listing"
                className="flex items-center gap-2 text-[15px] font-bold text-white hover:text-red-400 transition-colors pr-5 border-r border-white/15"
              >
                <Menu size={17} />
                <span>All Categories</span>
              </Link>
              <Link
                href="/"
                className={`h-full flex items-center transition-colors ${
                  pathname === "/"
                    ? "text-white font-bold border-b-2 border-[#eb1c24]"
                    : "text-gray-200 hover:text-white border-b-2 border-transparent"
                }`}
              >
                Home
              </Link>
              <Link
                href="/product-listing"
                className={`h-full flex items-center transition-colors ${
                  pathname === "/product-listing"
                    ? "text-white font-bold border-b-2 border-[#eb1c24]"
                    : "text-gray-200 hover:text-white border-b-2 border-transparent"
                }`}
              >
                Products
              </Link>
              <Link
                href="/shops"
                className={`h-full flex items-center transition-colors ${
                  pathname === "/shops"
                    ? "text-white font-bold border-b-2 border-[#eb1c24]"
                    : "text-gray-200 hover:text-white border-b-2 border-transparent"
                }`}
              >
                Suppliers
              </Link>
              <Link
                href="/rfq-feed"
                className={`h-full flex items-center transition-colors ${
                  pathname === "/rfq-feed"
                    ? "text-amber-300 font-bold border-b-2 border-[#eb1c24]"
                    : "text-amber-400 hover:text-amber-300 border-b-2 border-transparent"
                }`}
              >
                Buying Requests / RFQ
              </Link>
              <Link
                href="/auth/register-vendor"
                className={`h-full flex items-center transition-colors ${
                  pathname === "/auth/register-vendor"
                    ? "text-white font-bold border-b-2 border-[#eb1c24]"
                    : "text-gray-200 hover:text-white border-b-2 border-transparent"
                }`}
              >
                Become a Supplier
              </Link>
            </div>

            <Link
              href="/post-rfq"
              className="px-5 py-2.5 rounded-sm bg-[#eb1c24] hover:bg-[#c71118] text-white text-sm font-bold transition shadow-xs"
            >
              Submit RFQ (Request for Quotation) →
            </Link>
          </div>
        </div>

      </header>

      {/* ═══════════════════════════════════════════════════════════════
          MOBILE SLIDE-OUT DRAWER MENU (< lg)
      ═══════════════════════════════════════════════════════════════ */}
      {/* Overlay Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Container */}
      <div
        className={`lg:hidden fixed top-0 left-0 h-full w-[310px] max-w-[85vw] bg-white z-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="bg-white border-b border-gray-100 px-4 py-3.5 flex items-center justify-between shrink-0">
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-1.5"
          >
            {settings?.logo ? (
              <Image
                src={settings.logo}
                alt="Logo"
                width={150}
                height={48}
                className="h-18  w-auto object-contain"
              />
            ) : (
              <span className="text-2xl font-black tracking-tight text-red-600 font-sans">
                Xpoimpo
              </span>
            )}
          </Link>

          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-600 hover:text-[#eb1c24] transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {/* User Section */}
          <div className="p-4 bg-gray-50/80">
            {isLoggedIn ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-[#eb1c24] font-bold text-sm shrink-0">
                    {userInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-gray-900 truncate">{userName}</p>
                    <p className="text-xs text-gray-500 truncate">{userEmail}</p>
                  </div>
                </div>
                <div className="space-y-2 pt-1">
                  {(userRole === "vendor" || userRole === "seller") ? (
                    <Link
                      href="/dashboard/vendor-dashboard"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 w-full py-2 px-3 text-xs font-bold text-[#eb1c24] bg-red-50/80 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      Merchant / Vendor Dashboard
                    </Link>
                  ) : (userRole === "admin" || userRole === "super-admin") ? (
                    <a
                      href="http://localhost:3001/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 w-full py-2 px-3 text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      Super Admin Panel
                    </a>
                  ) : (
                    <Link
                      href="/dashboard/buyer-dashboard"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 w-full py-2 px-3 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:text-[#eb1c24] transition-colors"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      My Dashboard
                    </Link>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="py-2 text-center text-xs font-semibold text-white bg-[#eb1c24] rounded-lg hover:bg-[#d0171f] transition-colors"
                    >
                      My Profile
                    </Link>
                    {currentUser?.role !== "vendor" && (
                      <Link
                        href="/rfq-feed"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="py-2 text-center text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:text-[#eb1c24] transition-colors"
                      >
                        My RFQs
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/auth/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex-1 py-2.5 text-center text-xs font-bold text-white bg-[#eb1c24] hover:bg-[#d0171f] rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex-1 py-2.5 text-center text-xs font-bold text-gray-800 border border-gray-300 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Navigation Links (Synced with Desktop) */}
          <div className="py-3 px-2 space-y-0.5">
            <p className="px-3 pb-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Navigation
            </p>
            <Link
              href="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-md transition-colors ${
                pathname === "/" ? "bg-red-50 text-[#eb1c24]" : "text-gray-800 hover:bg-red-50 hover:text-[#eb1c24]"
              }`}
            >
              Home
            </Link>
            <div>
              <button
                type="button"
                onClick={() => setIsMobileCatOpen((p) => !p)}
                className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold rounded-md text-gray-800 hover:bg-red-50 hover:text-[#eb1c24] transition-colors cursor-pointer"
              >
                <span>Categories</span>
                <ChevronDown
                  size={16}
                  className={`transition-transform ${isMobileCatOpen ? "rotate-180 text-[#eb1c24]" : "text-gray-400"}`}
                />
              </button>
              {isMobileCatOpen && (
                <div className="pl-4 pr-2 py-1 space-y-1 max-h-60 overflow-y-auto">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/product-listing?category=${encodeURIComponent(cat.slug || cat.id)}`}
                      onClick={() => {
                        setIsMobileCatOpen(false);
                        setIsMobileMenuOpen(false);
                      }}
                      className="block px-3 py-1.5 text-xs font-medium text-gray-700 hover:text-[#eb1c24] hover:bg-red-50/50 rounded-md transition-colors"
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link
              href="/product-listing"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-md transition-colors ${
                pathname === "/product-listing" ? "bg-red-50 text-[#eb1c24]" : "text-gray-800 hover:bg-red-50 hover:text-[#eb1c24]"
              }`}
            >
              Products
            </Link>
            <Link
              href="/shops"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-md transition-colors ${
                pathname === "/shops" ? "bg-red-50 text-[#eb1c24]" : "text-gray-800 hover:bg-red-50 hover:text-[#eb1c24]"
              }`}
            >
              Suppliers
            </Link>
            <Link
              href="/rfq-feed"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-2 px-3 py-2.5 text-sm font-bold rounded-md transition-colors ${
                pathname === "/rfq-feed" ? "bg-red-50 text-[#eb1c24]" : "text-orange-600 hover:bg-red-50 hover:text-[#eb1c24]"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
              Buying Requests / RFQ
            </Link>
            <Link
              href="/auth/register-vendor"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-md transition-colors ${
                pathname === "/auth/register-vendor" ? "bg-red-50 text-[#eb1c24]" : "text-gray-800 hover:bg-red-50 hover:text-[#eb1c24]"
              }`}
            >
              Become a Supplier
            </Link>
          </div>

          {/* Categories */}
          <div className="py-3 px-2">
            <p className="px-3 pb-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Categories
            </p>
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                href={`/category?slug=${cat.slug ?? cat.id}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] rounded-md transition-colors"
              >
                {cat.image ? (
                  <Image
                    src={cat.image}
                    alt={cat.label}
                    width={18}
                    height={18}
                    className="w-4.5 h-4.5 object-cover rounded"
                    unoptimized
                  />
                ) : (
                  <Tag className="w-4 h-4 text-gray-400" />
                )}
                <span className="truncate">{cat.label}</span>
              </Link>
            ))}
          </div>

          {/* Contact Support */}
          <div className="p-4 space-y-2 text-xs text-gray-600">
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#eb1c24]" />
              <a href={`tel:${phone.replace(/\s+/g, "")}`} className="hover:underline">
                {phone}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#eb1c24]" />
              <a href={`mailto:${email}`} className="hover:underline">
                {email}
              </a>
            </div>
          </div>
        </div>

        {/* Drawer Footer (Sign out) */}
        {isLoggedIn && (
          <div className="p-4 border-t border-gray-100 bg-gray-50 shrink-0">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleLogout();
              }}
              disabled={isLogoutLoading}
              className="flex items-center justify-center gap-2 w-full py-2.5 text-xs font-bold text-red-600 border border-red-200 rounded-md hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        )}
      </div>
    </>
  );
}
