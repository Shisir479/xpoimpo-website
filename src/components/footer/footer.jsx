"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Facebook,
  Youtube,
  Instagram,
  Twitter,
  MapPin,
  Mail,
  Phone,
  Clock,
  ShieldCheck,
  Send,
  CreditCard,
} from "lucide-react";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import toast from "react-hot-toast";

export default function Footer() {
  const { data: settings } = useGetSettingsQuery();
  const [emailInput, setEmailInput] = useState("");

  const appStoreUrl =
    "https://res.cloudinary.com/dtges64tg/image/upload/w_135,h_42,f_auto,q_auto/v1759399126/appstore_waa00a.png";
  const googlePlayUrl =
    "https://res.cloudinary.com/dtges64tg/image/upload/w_135,h_42,f_auto,q_auto/v1759399057/googleplay_kxh8bu.png";

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!emailInput || !emailInput.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Thank you for subscribing to our newsletter!");
    setEmailInput("");
  };

  const phone = settings?.contactAndSocial?.phone || "+88 01810-185636";
  const email = settings?.contactAndSocial?.email || "support@milkomart.com";
  const address =
    settings?.contactAndSocial?.address ||
    "Pyramid Multi Products Industries Ltd. Fatehpur, Feni, Bangladesh";

  return (
    <footer className="w-full bg-[#11161f] text-gray-300 font-sans select-none border-t border-gray-800">
      {/* ═══════════════════════════════════════════════════════════════
          NEWSLETTER SUBSCRIPTION BAR (Top Tier)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="w-full border-b border-gray-800/80 bg-[#161c27] py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            {/* Left: Newsletter Pitch */}
            <div className="flex items-center gap-4 text-center lg:text-left">
              <div className="w-12 h-12 rounded-xl bg-[#eb1c24]/10 border border-[#eb1c24]/30 flex items-center justify-center shrink-0 hidden sm:flex">
                <Send className="w-6 h-6 text-[#eb1c24]" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Join Our Newsletter Now
                </h3>
                <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
                  Get daily updates about our latest products and exclusive discount offers.
                </p>
              </div>
            </div>

            {/* Right: Newsletter Input Box */}
            <form
              onSubmit={handleSubscribe}
              className="flex items-center w-full max-w-md bg-[#1f2636] border border-gray-700/80 rounded-sm overflow-hidden p-1 focus-within:border-[#eb1c24] focus-within:ring-1 focus-within:ring-[#eb1c24] transition-all"
            >
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter your email address..."
                className="flex-1 bg-transparent px-3.5 py-2 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none"
                required
              />
              <button
                type="submit"
                className="px-5 sm:px-6 py-2.5 bg-[#eb1c24] hover:bg-[#d0171f] text-white text-xs sm:text-sm font-bold tracking-wide transition-colors shrink-0 rounded-xs cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          MAIN FOOTER CONTENT (5 Columns Grid)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* ── Column 1: Brand & Contact (4 Cols) ── */}
          <div className="lg:col-span-4 flex flex-col space-y-5">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-1.5 w-fit" aria-label="Home">
              {settings?.logo ? (
                <Image
                  src={settings.logo}
                  alt="Logo"
                  width={200}
                  height={60}
                  className="h-14 sm:h-16 w-auto object-contain"
                />
              ) : (
                <span className="text-3xl sm:text-4xl font-black tracking-tight text-white font-sans">
                  milkomart<span className="text-[#eb1c24] text-4xl sm:text-5xl leading-none">.</span>
                </span>
              )}
            </Link>

            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed pr-2">
              We provide the highest quality products at the best market prices. Fast delivery, 100% genuine items, and 24/7 dedicated customer service.
            </p>

            {/* Contact Details List */}
            <ul className="space-y-3 pt-2 text-xs sm:text-sm">
              <li className="flex items-start gap-3 text-gray-300">
                <MapPin className="w-4 h-4 text-[#eb1c24] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{address}</span>
              </li>

              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#eb1c24] shrink-0" />
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="text-gray-300 hover:text-[#eb1c24] transition-colors font-medium"
                >
                  {phone}
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#eb1c24] shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="text-gray-300 hover:text-[#eb1c24] transition-colors truncate"
                >
                  {email}
                </a>
              </li>

              <li className="flex items-center gap-3 text-gray-400">
                <Clock className="w-4 h-4 text-[#eb1c24] shrink-0" />
                <span>Sat - Thu: 9:00 AM - 10:00 PM</span>
              </li>
            </ul>
          </div>

          {/* ── Column 2: Quick Links (2 Cols) ── */}
          <div className="lg:col-span-2 flex flex-col">
            <h4 className="text-sm sm:text-base font-bold text-white tracking-wider uppercase mb-4 relative pb-2 w-fit">
              Quick Links
              <span className="absolute bottom-0 left-0 w-8 h-[2px] bg-[#eb1c24]" />
            </h4>

            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              <li>
                <Link href="/" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/product-listing" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/deals" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  Flash Deals
                </Link>
              </li>
              <li>
                <Link href="/all-product-brand" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  Top Brands
                </Link>
              </li>
              <li>
                <Link href="/shops" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  Verified Shops
                </Link>
              </li>
            </ul>
          </div>

          {/* ── Column 3: Customer Care (2 Cols) ── */}
          <div className="lg:col-span-2 flex flex-col">
            <h4 className="text-sm sm:text-base font-bold text-white tracking-wider uppercase mb-4 relative pb-2 w-fit">
              Customer Care
              <span className="absolute bottom-0 left-0 w-8 h-[2px] bg-[#eb1c24]" />
            </h4>

            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              <li>
                <Link href="/dashboard" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  My Wishlist
                </Link>
              </li>
              <li>
                <Link href="/dashboard/checkout" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  View Cart
                </Link>
              </li>
              <li>
                <Link href="/faqs-page" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  FAQs & Help
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* ── Column 4: Policies (2 Cols) ── */}
          <div className="lg:col-span-2 flex flex-col">
            <h4 className="text-sm sm:text-base font-bold text-white tracking-wider uppercase mb-4 relative pb-2 w-fit">
              Policies
              <span className="absolute bottom-0 left-0 w-8 h-[2px] bg-[#eb1c24]" />
            </h4>

            <ul className="space-y-2.5 text-xs sm:text-[13px]">
              <li>
                <Link href="/privacy-policy" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-conditions" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  Return & Refund
                </Link>
              </li>
              <li>
                <Link href="/privacy-trust" className="text-gray-400 hover:text-[#eb1c24] hover:translate-x-1 transition-all inline-block">
                  Trust & Security
                </Link>
              </li>
            </ul>
          </div>

          {/* ── Column 5: Download App & Social (2 Cols) ── */}
          <div className="lg:col-span-2 flex flex-col space-y-4">
            <h4 className="text-sm sm:text-base font-bold text-white tracking-wider uppercase relative pb-2 w-fit">
              Mobile App
              <span className="absolute bottom-0 left-0 w-8 h-[2px] bg-[#eb1c24]" />
            </h4>

            <p className="text-xs text-gray-400">
              Download our mobile app for faster and easier shopping.
            </p>

            {/* App Store Badges */}
            <div className="flex flex-col gap-2.5 pt-1">
              <a href="#" className="hover:opacity-85 transition-opacity inline-block w-fit">
                <Image
                  src={appStoreUrl}
                  alt="Download on the App Store"
                  width={125}
                  height={38}
                  className="rounded-sm shadow-sm"
                  unoptimized
                />
              </a>
              <a href="#" className="hover:opacity-85 transition-opacity inline-block w-fit">
                <Image
                  src={googlePlayUrl}
                  alt="Get it on Google Play"
                  width={125}
                  height={38}
                  className="rounded-sm shadow-sm"
                  unoptimized
                />
              </a>
            </div>

            {/* Social Icons */}
            <div className="pt-2">
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wider block mb-2">
                Follow Us
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={settings?.contactAndSocial?.facebookUrl?.[0] || "https://facebook.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-[#1f2636] hover:bg-[#eb1c24] text-gray-300 hover:text-white flex items-center justify-center transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href={settings?.contactAndSocial?.youtubeUrl?.[0] || "https://youtube.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-[#1f2636] hover:bg-[#eb1c24] text-gray-300 hover:text-white flex items-center justify-center transition-colors"
                  aria-label="YouTube"
                >
                  <Youtube className="w-4 h-4" />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-[#1f2636] hover:bg-[#eb1c24] text-gray-300 hover:text-white flex items-center justify-center transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-[#1f2636] hover:bg-[#eb1c24] text-gray-300 hover:text-white flex items-center justify-center transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          BOTTOM BAR: Copyright & Supported Payment Badges
      ═══════════════════════════════════════════════════════════════ */}
      <div className="w-full bg-[#0a0e14] border-t border-gray-800/80 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-400">
            {/* Copyright */}
            <p className="text-center md:text-left">
              © {new Date().getFullYear()} <span className="text-white font-bold">Rong Maya</span>. All rights reserved.
            </p>

            {/* Payment Method Badges */}
            <div className="flex items-center gap-2 text-[11px] text-gray-400">
              <span className="hidden sm:inline font-medium text-gray-500">We Accept:</span>
              <div className="flex items-center gap-1.5 font-bold">
                <div className="h-7 w-[46px] bg-white border border-gray-700/60 rounded flex items-center justify-center p-1">
                  <img src="https://res.cloudinary.com/duqlhfshv/image/upload/v1789622843/c34b1744cdd3f245d55d444f74c9f9b9_qowrwo.png" />
                </div>
                <div className="h-7 w-[46px] bg-white border border-gray-700/60 rounded flex items-center justify-center p-1">
                  <img src="https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png" alt="Nagad" className="w-full h-full object-contain" />
                </div>
                <div className="h-7 w-[46px] bg-white border border-gray-700/60 rounded flex items-center justify-center p-1">
                  <img src="https://res.cloudinary.com/duqlhfshv/image/upload/v1789622944/vecteezy_rocket-color-logo-mobile-banking-icon_68706013_mlyiud.png" alt="Rocket" className="w-full h-full object-contain" />
                </div>
                <div className="h-7 w-[46px] bg-white border border-gray-700/60 rounded flex items-center justify-center p-1">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="w-full h-full object-contain" />
                </div>
                <span className="px-2 py-1 h-7 flex items-center bg-[#161c27] border border-gray-700/60 rounded text-gray-300 text-xs">COD</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
