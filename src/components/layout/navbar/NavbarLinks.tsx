"use client";

import Link from "next/link";

export default function NavbarLinks() {
  return (
    <nav className="flex items-center gap-5 text-sm text-white">
      <Link href="/" className="hover:underline">Home</Link>
      <Link href="/product-listing" className="hover:underline">Product</Link>
      <Link
        href="/timeline"
        className="font-semibold text-amber-300 hover:text-amber-200 flex items-center gap-1.5 transition"
      >
        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
        RFQ Timeline
      </Link>
      <Link
        href="/pricing"
        className="font-semibold text-purple-200 hover:text-white transition"
      >
        👑 Merchant Plans
      </Link>
      <Link href="/about" className="hover:underline">About</Link>
      <Link href="/contact-us" className="hover:underline">Contact</Link>
    </nav>
  );
}
