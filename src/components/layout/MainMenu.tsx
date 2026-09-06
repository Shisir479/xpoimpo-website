"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShoppingCart, LogOut } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { selectCartCount } from "@/redux/featured/customer/customerSlice";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useLogoutMutation } from "@/redux/featured/auth/authApi";

export default function MainMenu() {
  // 🔢 কার্ট কাউন্ট (ডায়নামিক ব্যাজ)
  const cartCount = useAppSelector(selectCartCount);
  // 👤 বর্তমান ইউজার
  const currentUser = useAppSelector(selectCurrentUser);
  // 🔐 লগআউট মিউটেশন
  const [logoutMutation, { isLoading: isLogoutLoading }] = useLogoutMutation();

  const router = useRouter();

  const isLoggedIn = Boolean(currentUser?.id);
  const displayName =
    currentUser?.name ??
    (currentUser?.email ? currentUser.email.split("@")[0] : undefined);

  // User image URL - API থেকে আসা image বা fallback avatar
  const userImage = currentUser?.image || "/banner.png";

  // User image debugging removed

  // 🚪 লগআউট হ্যান্ডলার: ব্যাকএন্ড হিট + লোকাল ক্লিন + রিডাইরেক্ট
  const handleLogout = async () => {
    try {
      const userId = currentUser?.id ?? "";
      if (userId) {
        await logoutMutation(userId).unwrap();
      } else {
        // fallback: local/session storage ক্লিয়ার (যদি টোকেন থাকে)
        const keys = ["accessToken", "refreshToken", "token", "auth", "user"];
        for (const k of keys) {
          try {
            localStorage.removeItem(k);
          } catch { }
          try {
            sessionStorage.removeItem(k);
          } catch { }
        }
      }
    } catch {
      // নেটওয়ার্ক ফেল হলেও আমরা রিডাইরেক্ট করাবো
    } finally {
      router.replace("/auth/login");
    }
  };

  return (
    <>
      
    </>
  );
}