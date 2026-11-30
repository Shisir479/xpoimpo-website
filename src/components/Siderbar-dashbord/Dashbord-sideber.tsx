"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  User,
  Package,
  BarChart3,
  Heart,
  CreditCard,
  MapPin,
  Lock,
  Truck,
  Store,
  MessageSquare,
  PlusCircle,
  LucideIcon,
} from "lucide-react";

import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useAppSelector } from "@/redux/hooks";
import { useGetSingleUserQuery } from "@/redux/featured/user/userApi";

interface SidebarItem {
  icon: LucideIcon;
  label: string;
  path: string;
}

const buyerSidebarItems: SidebarItem[] = [
  { icon: BarChart3, label: "Buyer Dashboard", path: "/dashboard/user-dashboard" },
  { icon: MessageSquare, label: "My RFQ & Inquiries", path: "/rfq-feed" },
  { icon: User, label: "Company Profile", path: "/dashboard/profile" },
  { icon: Heart, label: "Sourcing Wishlist", path: "/dashboard/wishlistItems" },
  { icon: MapPin, label: "Delivery Address", path: "/dashboard/addressesPage" },
  { icon: Lock, label: "Security & Password", path: "/dashboard/changePasswordPage" },
];

const vendorSidebarItems: SidebarItem[] = [
  { icon: Store, label: "Vendor Dashboard", path: "/dashboard/vendor-dashboard" },
  { icon: Package, label: "My Wholesale Products", path: "/product-listing" },
  { icon: MessageSquare, label: "Buyer RFQs & Quotes", path: "/rfq-feed" },
  { icon: User, label: "Storefront Profile", path: "/dashboard/profile" },
  { icon: Lock, label: "Security & Password", path: "/dashboard/changePasswordPage" },
];

import { useSession } from "next-auth/react";

interface UserApiResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    name: string;
    email: string;
    image?: string;
  };
}

interface DashboardSidebarProps {
  onClose?: () => void;
}

export default function DashboardSidebar({ onClose }: DashboardSidebarProps) {
  const pathname = usePathname();
  const currentUser = useAppSelector(selectCurrentUser);
  const { data: session } = useSession();

  const userId = currentUser?._id || currentUser?.id || session?.user?.id || (session?.user as any)?._id;

  const { data: userData } = useGetSingleUserQuery(userId as string, {
    skip: !userId,
  }) as { data?: UserApiResponse };

  const activeUser = (userData as any)?.data || userData || currentUser || session?.user;
  const userRole = ((activeUser as any)?.role || currentUser?.role || (session?.user as any)?.role || "").toLowerCase();
  const isVendor = userRole === "vendor" || userRole === "seller";
  const userName = (activeUser as any)?.name || currentUser?.name || session?.user?.name || "User";
  const userEmail = (activeUser as any)?.email || currentUser?.email || session?.user?.email || "";
  const userImage =
    (activeUser as any)?.image ||
    (activeUser as any)?.data?.image ||
    currentUser?.image ||
    (session?.user as any)?.image ||
    "/default-profile.png";

  const userInitials = (userName || "U")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n: string) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "U";

  return (
    <Card className="w-full lg:w-64 bg-white shadow-sm border border-gray-100 rounded-2xl overflow-hidden">
      <CardContent className="p-0">
        {/* User Info */}
        <div className="p-6 bg-[#1b263b] text-white">
          <div className="flex items-center gap-4">
            <Avatar className="w-12 h-12 border-2 border-[#85e449]">
              <AvatarImage src={userImage} />
              <AvatarFallback className="bg-[#85e449] text-[#1b263b] font-bold p-1 rounded-full">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-0.5 min-w-0">
              <div className="text-white font-bold truncate">{userName}</div>
              <div className="text-xs text-gray-300 truncate">{userEmail}</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1.5 bg-white">
          {(isVendor ? vendorSidebarItems : buyerSidebarItems).map((item) => {
            const isActive = pathname === item.path;

            return (
              <Link
                key={item.label}
                href={item.path}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={[
                  "group flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200",
                  "focus:outline-none focus:ring-2 focus:ring-[#85e449]/30",
                  isActive
                    ? "bg-[#1b263b] text-[#85e449] shadow-sm font-bold"
                    : "text-gray-600 hover:bg-gray-50 hover:text-[#1b263b]",
                ].join(" ")}
              >
                <item.icon
                  className={[
                    "w-5 h-5 transition-transform group-hover:scale-110",
                    isActive
                      ? "text-[#85e449]"
                      : "text-gray-400 group-hover:text-[#1b263b]",
                  ].join(" ")}
                />
                <span className="text-current">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </CardContent>
    </Card>
  );
}
