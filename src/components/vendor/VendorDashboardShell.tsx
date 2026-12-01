"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useAppSelector, useAppDispatch } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import {
  LayoutGrid,
  Package,
  PlusCircle,
  MessageSquare,
  Users,
  Settings,
  Menu,
  X,
  LogOut,
  ExternalLink,
  Bell,
  User,
} from "lucide-react";

const vendorNavGroups = [
  {
    title: "MAIN",
    items: [
      {
        label: "Vendor Dashboard",
        href: "/dashboard/vendor-dashboard",
        icon: LayoutGrid,
      },
    ],
  },
  {
    title: "PRODUCT MANAGEMENT",
    items: [
      {
        label: "My Products",
        href: "/dashboard/vendor-dashboard/my-products",
        icon: Package,
      },
      {
        label: "Add New Product",
        href: "/dashboard/vendor-dashboard/add-product",
        icon: PlusCircle,
      },
    ],
  },
  {
    title: "INQUIRY MANAGEMENT",
    items: [
      {
        label: "Product Inquiries",
        href: "/dashboard/vendor-dashboard/product-inquiries",
        icon: MessageSquare,
      },
      {
        label: "Buyer Inquiries",
        href: "/rfq-feed",
        icon: Users,
      },
    ],
  },
  {
    title: "STOREFRONT",
    items: [
      {
        label: "Shop Profile & Settings",
        href: "/dashboard/vendor-dashboard/shop-profile",
        icon: Settings,
      },
      {
        label: "Back to Marketplace",
        href: "/",
        icon: ExternalLink,
      },
    ],
  },
];

export default function VendorDashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const dispatch = useAppDispatch();

  const userName = session?.user?.name || currentUser?.name || "Vendor";
  const userEmail = session?.user?.email || currentUser?.email || "";

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("persist:root");
    }
    await signOut({ callbackUrl: "/auth/login" });
  };

  return (
    <div className="flex min-h-screen w-full bg-[#f8fafc]">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Fixed Sidebar (Matches Admin Panel) */}
      <aside
        className={`fixed top-0 left-0 h-full bg-white border-r border-gray-200/80 z-50 transition-all duration-300 flex flex-col justify-between ${
          isSidebarOpen ? "w-64" : "w-20"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 px-4 border-b border-gray-100 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-[#eb1c24] text-white flex items-center justify-center font-black text-sm shrink-0">
                R
              </div>
              {isSidebarOpen && (
                <div className="leading-tight">
                  <div className="font-black text-gray-900 text-sm tracking-tight">
                    RongMaya
                  </div>
                  <div className="text-[10px] font-bold text-[#eb1c24] uppercase tracking-wider">
                    VENDOR PORTAL
                  </div>
                </div>
              )}
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden text-gray-500 hover:text-gray-800"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Groups */}
          <div className="p-3 space-y-5 overflow-y-auto max-h-[calc(100vh-8rem)]">
            {vendorNavGroups.map((group) => (
              <div key={group.title} className="space-y-1">
                {isSidebarOpen && (
                  <div className="px-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    {group.title}
                  </div>
                )}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                        active
                          ? "bg-blue-50 text-blue-700 font-semibold"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      } ${!isSidebarOpen ? "justify-center px-2" : ""}`}
                    >
                      <Icon
                        size={18}
                        className={active ? "text-blue-600" : "text-gray-400"}
                      />
                      {isSidebarOpen && (
                        <span className="truncate text-[13px]">{item.label}</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Sign Out */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50 transition font-medium ${
              !isSidebarOpen ? "justify-center" : ""
            }`}
          >
            <LogOut size={18} />
            {isSidebarOpen && <span className="text-[13px]">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          isSidebarOpen ? "lg:ml-64" : "lg:ml-20"
        }`}
      >
        {/* Topbar (Matches Admin Panel) */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-gray-200/80 px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (window.innerWidth < 1024) {
                  setMobileOpen(!mobileOpen);
                } else {
                  setIsSidebarOpen(!isSidebarOpen);
                }
              }}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition"
            >
              <Menu size={18} />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 rounded-full text-gray-500 hover:bg-gray-100 transition relative">
              <Bell size={18} />
            </button>
            <div className="relative pl-2 border-l border-gray-200">
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2.5 hover:bg-gray-50 p-1.5 rounded-xl transition cursor-pointer text-left"
              >
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                  <User size={16} />
                </div>
                <div className="hidden sm:block leading-tight">
                  <div className="text-xs font-bold text-gray-900">{userName}</div>
                  <div className="text-[11px] text-gray-400">{userEmail}</div>
                </div>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-gray-100 rounded-xl shadow-lg py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <div className="text-xs font-bold text-gray-900 truncate">{userName}</div>
                    <div className="text-[11px] text-gray-400 truncate">{userEmail}</div>
                  </div>
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    <User size={14} className="text-gray-400" />
                    <span>Profile</span>
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    <Settings size={14} className="text-gray-400" />
                    <span>Settings</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-600 hover:bg-red-50 font-semibold border-t border-gray-100 mt-1 pt-2"
                  >
                    <LogOut size={14} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
