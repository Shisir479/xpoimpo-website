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
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState(false);
  const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
  const [isPagesDropdownOpen, setIsPagesDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isTier2UserDropdownOpen, setIsTier2UserDropdownOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [guestCartCount, setGuestCartCount] = useState(0);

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
      <div className="w-full bg-[#fcfcfd] border-b border-gray-200/70 text-[11px] sm:text-[13px] text-gray-500 font-normal select-none py-1 sm:py-0">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between min-h-[30px] sm:h-9 gap-2">
            {/* Left: Contact Info */}
            <div className="flex items-center gap-3 sm:gap-6 min-w-0">
              {phone && (
                <div className="flex items-center gap-1 text-gray-600 shrink-0">
                  <Phone className="w-3 h-3 text-[#eb1c24] shrink-0 sm:hidden" />
                  <span className="hidden sm:inline">Call Us:</span>
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="font-medium sm:font-normal text-gray-700 hover:text-[#eb1c24] transition-colors"
                  >
                    {phone}
                  </a>
                </div>
              )}
              {email && (
                <div className="flex items-center gap-1 text-gray-600 min-w-0">
                  <Mail className="w-3 h-3 text-[#eb1c24] shrink-0 sm:hidden" />
                  <span className="hidden sm:inline">Email:</span>
                  <a
                    href={`mailto:${email}`}
                    className="font-normal text-gray-700 hover:text-[#eb1c24] transition-colors truncate max-w-[130px] sm:max-w-none"
                  >
                    {email}
                  </a>
                </div>
              )}
            </div>

            {/* Right: Track Order & Fresh Guarantee */}
            <div className="flex items-center gap-3 text-[10px] sm:text-xs text-gray-500 shrink-0">
              <Link
                href="/track-order"
                className="flex items-center gap-1 text-gray-600 hover:text-[#eb1c24] font-medium transition-colors"
              >
                <Truck className="w-3.5 h-3.5 text-[#eb1c24]" />
                <span>Track Order</span>
              </Link>
              <span className="hidden sm:inline text-gray-300">|</span>
              <span className="bg-red-50 text-[#eb1c24] px-2 py-0.5 rounded-full font-semibold sm:bg-transparent sm:text-gray-500 sm:font-normal sm:p-0">
                Fresh & Quality Guaranteed
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          STICKY HEADER (Tier 2 & Tier 3 stick to top of page on scroll)
      ═══════════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-50 w-full bg-white shadow-md select-none">
        {/* ═══════════════════════════════════════════════════════════════
            TIER 2 ▸ Middle White Nav Bar (Logo + Links + Wishlist + Cart)
        ═══════════════════════════════════════════════════════════════ */}
        <div className="w-full bg-white border-b border-gray-100 py-2 sm:py-3">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              {/* ── Left: Logo ── */}
              <div className="flex items-center gap-3">
              {/* Mobile Menu Button (< lg) */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-1.5 text-gray-700 hover:text-[#eb1c24] rounded-md transition-colors"
                aria-label="Open Mobile Menu"
              >
                <Menu className="w-6 h-6" />
              </button>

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
                  <span className="text-xl sm:text-3xl lg:text-[34px] font-black tracking-tight text-gray-900 font-sans">
                    milkomart<span className="text-[#eb1c24] text-3xl sm:text-4xl lg:text-[40px] leading-none">.</span>
                  </span>
                )}
              </Link>
            </div>

            {/* ── Center: Desktop Navigation Links (≥ lg) ── */}
            <nav className="hidden lg:flex items-center gap-7 xl:gap-8">
              {/* Home Link */}
              <Link
                href="/"
                className={`text-[15px] font-semibold transition-colors ${
                  pathname === "/" ? "text-[#eb1c24]" : "text-gray-800 hover:text-[#eb1c24]"
                }`}
              >
                Home
              </Link>

              {/* Shop Dropdown */}
              <div
                className="relative group py-2"
                onMouseEnter={() => setIsShopDropdownOpen(true)}
                onMouseLeave={() => setIsShopDropdownOpen(false)}
              >
                <button className="flex items-center gap-1 text-[15px] font-semibold text-gray-800 hover:text-[#eb1c24] transition-colors">
                  <span>Shop</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-600 group-hover:text-[#eb1c24] transition-transform duration-200 group-hover:rotate-180" />
                </button>

                {isShopDropdownOpen && (
                  <div className="absolute top-full left-0 w-52 bg-white rounded-lg shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <Link
                      href="/product-listing"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                    >
                      All Products
                    </Link>
                    <Link
                      href="/product-listing"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                    >
                      Flash Deals
                    </Link>
                    {/* <Link
                      href="/all-product-brand"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                    >
                      Top Brands
                    </Link> */}
                    <Link
                      href="/product-listing"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                    >
                      Verified Shops
                    </Link>
                  </div>
                )}
              </div>

              {/* Pages Dropdown */}
              <div
                className="relative group py-2"
                onMouseEnter={() => setIsPagesDropdownOpen(true)}
                onMouseLeave={() => setIsPagesDropdownOpen(false)}
              >
                <button className="flex items-center gap-1 text-[15px] font-semibold text-gray-800 hover:text-[#eb1c24] transition-colors">
                  <span>Pages</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-600 group-hover:text-[#eb1c24] transition-transform duration-200 group-hover:rotate-180" />
                </button>

                {isPagesDropdownOpen && (
                  <div className="absolute top-full left-0 w-52 bg-white rounded-lg shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <Link
                      href="/about"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                    >
                      About Us
                    </Link>
                    <Link
                      href="/contact-us"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                    >
                      Contact Us
                    </Link>
                    <Link
                      href="/faqs-page"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                    >
                      FAQ & Help
                    </Link>
                    <Link
                      href="/terms-conditions"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                    >
                      Terms & Conditions
                    </Link>
                    <Link
                      href="/privacy-policy"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                    >
                      Privacy Policy
                    </Link>
                    <Link
                      href="/return-policy"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                    >
                      Return Policy
                    </Link>
                  </div>
                )}
              </div>

              {/* Blogs */}
              

              {/* About */}
              <Link
                href="/about"
                className={`text-[15px] font-semibold transition-colors ${
                  pathname === "/about" ? "text-[#eb1c24]" : "text-gray-800 hover:text-[#eb1c24]"
                }`}
              >
                About
              </Link>

              {/* Contact */}
              <Link
                href="/contact-us"
                className={`text-[15px] font-semibold transition-colors ${
                  pathname === "/contact-us" ? "text-[#eb1c24]" : "text-gray-800 hover:text-[#eb1c24]"
                }`}
              >
                Contact
              </Link>

              {/* Become A Vendor */}
              
            </nav>

            {/* ── Right: Wishlist & Cart & Account ── */}
            <div className="flex items-center gap-4 sm:gap-6">
              {/* Wishlist */}
              <Link
                href="/wishlist"
                className="relative flex items-center justify-center p-1 text-gray-800 hover:text-[#eb1c24] transition-colors group"
                aria-label="Wishlist"
              >
                <Heart className="w-6 h-6 group-hover:scale-105 transition-transform" strokeWidth={1.8} />
                <span className="absolute -top-1 -right-1.5 min-w-[17px] h-[17px] px-1 bg-[#eb1c24] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {isClient ? wishlistCount : 0}
                </span>
              </Link>

              {/* Cart */}
              <button
                onClick={handleCartClick}
                className="flex items-center gap-2 group text-left cursor-pointer"
                aria-label="Shopping Cart"
              >
                <div className="relative flex items-center justify-center p-1 text-gray-800 group-hover:text-[#eb1c24] transition-colors">
                  <ShoppingCart className="w-6 h-6 group-hover:scale-105 transition-transform" strokeWidth={1.8} />
                  <span className="absolute -top-1 -right-1.5 min-w-[17px] h-[17px] px-1 bg-[#eb1c24] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {isClient ? displayCartCount : 0}
                  </span>
                </div>

                <span className="text-[15px] font-bold text-gray-900 group-hover:text-[#eb1c24] transition-colors whitespace-nowrap">
                  ৳{displayCartAmount.toFixed(2)}
                </span>
              </button>

              {/* Tier 2 Profile Dropdown (Medium & Large screens) */}
              {isLoggedIn ? (
                <div ref={tier2UserDropdownRef} className="relative hidden md:block">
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
                        <Link
                          href="/dashboard/user-dashboard"
                          onClick={() => setIsTier2UserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-gray-500" />
                          My Dashboard
                        </Link>
                        <Link
                          href="/dashboard/profile"
                          onClick={() => setIsTier2UserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                        >
                          <UserIcon className="w-3.5 h-3.5 text-gray-500" />
                          My Profile
                        </Link>
                        <Link
                          href="/dashboard/orders"
                          onClick={() => setIsTier2UserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                        >
                          <Package className="w-3.5 h-3.5 text-gray-500" />
                          My Orders
                        </Link>
                        <Link
                          href="/track-order"
                          onClick={() => setIsTier2UserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                        >
                          <Truck className="w-3.5 h-3.5 text-gray-500" />
                          Track Order
                        </Link>
                        <Link
                          href="/dashboard/wishlistItems"
                          onClick={() => setIsTier2UserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                        >
                          <Heart className="w-3.5 h-3.5 text-gray-500" />
                          Wishlist
                        </Link>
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
                <Link
                  href="/auth/login"
                  className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-gray-700 hover:text-[#eb1c24] hover:bg-gray-50 transition-colors border border-gray-200"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          TIER 3 ▸ Bottom Red Bar (ALL CATEGORIES + Search Bar)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="w-full bg-[#eb1c24] py-1.5 shadow-sm">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 sm:gap-4">
            {/* ── ALL CATEGORIES Button ── */}
            <div ref={catDropdownRef} className="relative shrink-0">
              <button
                onClick={() => setIsCatDropdownOpen(!isCatDropdownOpen)}
                className="flex items-center justify-between gap-1.5 sm:gap-4 px-2 sm:px-5 h-9 sm:h-10 bg-[#c8101a] hover:bg-[#b80f17] text-white text-[11px] sm:text-sm font-bold tracking-wider uppercase rounded-xs sm:rounded-sm transition-colors cursor-pointer shadow-inner shrink-0"
              >
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Menu className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white shrink-0" strokeWidth={2.5} />
                  <span className="whitespace-nowrap hidden sm:inline">ALL CATEGORIES</span>
                  <span className="whitespace-nowrap sm:hidden">CATEGORIES</span>
                </div>
                <ChevronDown
                  className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/90 transition-transform duration-200 shrink-0 ${
                    isCatDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Category Dropdown List */}
              {isCatDropdownOpen && (
                <div className="absolute top-full left-0 mt-1 w-60 sm:w-72 max-w-[85vw] bg-white shadow-2xl border border-gray-200 rounded-b-md z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                  <div className="py-2 max-h-96 overflow-y-auto divide-y divide-gray-50">
                    <Link
                      href="/product-listing"
                      onClick={() => setIsCatDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#eb1c24] hover:bg-red-50 transition-colors"
                    >
                      <Tag className="w-4 h-4" />
                      All Products
                    </Link>

                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category?slug=${cat.slug ?? cat.id}`}
                        onClick={() => setIsCatDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-xs sm:text-sm text-gray-700 hover:bg-red-50 hover:text-[#eb1c24] transition-colors"
                      >
                        {cat.image ? (
                          <Image
                            src={cat.image}
                            alt={cat.label}
                            width={20}
                            height={20}
                            className="w-5 h-5 object-cover rounded"
                            unoptimized
                          />
                        ) : (
                          <div className="w-5 h-5 rounded bg-red-100 flex items-center justify-center shrink-0">
                            <Tag className="w-3 h-3 text-[#eb1c24]" />
                          </div>
                        )}
                        <span className="truncate">{cat.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Search Bar ── */}
            <div className="flex-1 min-w-0">
              <SmartSearch
                variant="header"
                placeholder="Enter your keyword..."
                onSearch={(q) => router.push(`/product-listing?search=${encodeURIComponent(q)}`)}
              />
            </div>
          </div>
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
              <span className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 font-sans">
                milkomart<span className="text-[#eb1c24]">.</span>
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
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    href="/dashboard/user-dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2 text-center text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:text-[#eb1c24] transition-colors"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2 text-center text-xs font-semibold text-white bg-[#eb1c24] rounded-lg hover:bg-[#d0171f] transition-colors"
                  >
                    My Profile
                  </Link>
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

          {/* Navigation Links */}
          <div className="py-3 px-2">
            <p className="px-3 pb-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Navigation
            </p>
            <Link
              href="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-red-50 hover:text-[#eb1c24] rounded-md transition-colors"
            >
              Home
            </Link>
            <Link
              href="/product-listing"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-red-50 hover:text-[#eb1c24] rounded-md transition-colors"
            >
              Shop All
            </Link>
            <Link
              href="/deals"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-red-50 hover:text-[#eb1c24] rounded-md transition-colors"
            >
              Flash Deals & Blogs
            </Link>
            {/* <Link
              href="/all-product-brand"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-red-50 hover:text-[#eb1c24] rounded-md transition-colors"
            >
              Brands
            </Link> */}
            <Link
              href="/track-order"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-red-50 hover:text-[#eb1c24] rounded-md transition-colors"
            >
              Track Order
            </Link>
            <Link
              href="/about"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-red-50 hover:text-[#eb1c24] rounded-md transition-colors"
            >
              About
            </Link>
            <Link
              href="/contact-us"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-red-50 hover:text-[#eb1c24] rounded-md transition-colors"
            >
              Contact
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
