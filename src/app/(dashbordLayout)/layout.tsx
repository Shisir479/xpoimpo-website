"use client";

import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import Footer from "@/components/footer/footer";
import DashboardSideber from "@/components/Siderbar-dashbord/Dashbord-sideber";
import SmallNavbar from "@/components/SmallNavbar/SmallNavbar";
import Navbar from "@/components/modules/Navbar/Navbar";
import VendorDashboardShell from "@/components/vendor/VendorDashboardShell";
import BuyerDashboardShell from "@/components/buyer/BuyerDashboardShell";

interface AccountLayoutProps {
  children: React.ReactNode;
}

export default function AccountLayout({ children }: AccountLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const isCheckoutPage = pathname.startsWith("/dashboard/checkout");
  const isVendorDashboard = pathname.startsWith("/dashboard/vendor-dashboard");
  const isBuyerDashboard =
    pathname.startsWith("/dashboard/buyer-dashboard") ||
    pathname.startsWith("/dashboard/user-dashboard");
  const showSidebar = !isCheckoutPage;

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", sidebarOpen);
    return () => document.body.classList.remove("overflow-hidden");
  }, [sidebarOpen]);

  // Automatically close mobile sidebar on navigation
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  if (isVendorDashboard) {
    return <VendorDashboardShell>{children}</VendorDashboardShell>;
  }

  if (isBuyerDashboard) {
    return <BuyerDashboardShell>{children}</BuyerDashboardShell>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      {/* === Header/Navbar === */}
      <Navbar />

      {/* === Main Content Area === */}
      <div className="flex-1 w-full py-4 sm:py-6 lg:py-8">
        {showSidebar ? (
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Mobile Toggle Button */}
            <div className="lg:hidden mb-4 flex items-center justify-between bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-xs">
              <span className="text-sm font-semibold text-gray-700">Account Menu</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSidebarOpen(true)}
                className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                <Menu className="h-4 w-4" />
                <span>Navigation</span>
              </Button>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 items-start">
              {/* Desktop Sticky Sidebar */}
              <aside className="hidden lg:block w-64 shrink-0 sticky top-24 z-10">
                <DashboardSideber />
              </aside>

              {/* Main Content */}
              <main className="flex-1 min-w-0 w-full">
                {children}
              </main>
            </div>
          </div>
        ) : (
          <main className="w-full">
            {children}
          </main>
        )}
      </div>

      {/* === Mobile Sidebar Drawer Overlay === */}
      {showSidebar && sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative flex flex-col w-72 max-w-[80vw] h-full bg-white shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-base font-bold text-gray-900">Dashboard Menu</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
                className="rounded-full cursor-pointer"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              <DashboardSideber onClose={() => setSidebarOpen(false)} />
            </div>
          </div>
        </div>
      )}

      {/* === Mobile Bottom Navbar === */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden">
        <SmallNavbar />
      </div>

      {/* === Footer === */}
      <Footer />
    </div>
  );
}