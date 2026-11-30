"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, Store, ArrowRight, ShieldCheck, Check } from "lucide-react";

export default function RegisterLandingPage() {
  const [activeRole, setActiveRole] = useState<"buyer" | "vendor">("buyer");

  return (
    <div className="min-h-[85vh] bg-[#f8f9fa] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-4xl w-full space-y-8">
        {/* Brand / Header */}
        <div className="text-center space-y-3">
          <Link href="/" className="inline-block">
            <h1 className="text-3xl sm:text-4xl font-black text-[#eb1c24] tracking-tight">
              RongMaya B2B Marketplace
            </h1>
          </Link>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">
            Create Your B2B Account
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
            Choose your account type to get started. You can use one unified account to both source products as a Buyer and sell as a Supplier.
          </p>
        </div>

        {/* Dual Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Option A: Register as Buyer */}
          <div
            onClick={() => setActiveRole("buyer")}
            className={`p-6 sm:p-8 rounded-3xl border-2 transition cursor-pointer flex flex-col justify-between space-y-6 ${
              activeRole === "buyer"
                ? "border-blue-600 bg-white shadow-xl ring-2 ring-blue-500/20"
                : "border-gray-200 bg-white/70 hover:border-gray-300 shadow-sm"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  <Building2 size={24} />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                  Wholesale Procurement
                </span>
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-gray-900">Register as Buyer</h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  For importers, retailers, wholesalers, and corporate procurement teams seeking direct factory supply.
                </p>
              </div>

              <ul className="text-xs text-gray-600 space-y-2 pt-2 border-t">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-blue-600 shrink-0" />
                  <span>Post unlimited Buying Requests (RFQs)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-blue-600 shrink-0" />
                  <span>Receive competitive factory quotes</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-blue-600 shrink-0" />
                  <span>Direct phone, WhatsApp & email contact</span>
                </li>
              </ul>
            </div>

            <Link
              href="/auth/register-buyer"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition shadow-md"
            >
              <span>Continue as Buyer</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {/* Option B: Register as Seller / Supplier */}
          <div
            onClick={() => setActiveRole("vendor")}
            className={`p-6 sm:p-8 rounded-3xl border-2 transition cursor-pointer flex flex-col justify-between space-y-6 ${
              activeRole === "vendor"
                ? "border-[#eb1c24] bg-white shadow-xl ring-2 ring-red-500/20"
                : "border-gray-200 bg-white/70 hover:border-gray-300 shadow-sm"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-red-100 text-[#eb1c24] flex items-center justify-center font-bold">
                  <Store size={24} />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#eb1c24] bg-red-50 px-2.5 py-1 rounded-full">
                  Manufacturer / Factory
                </span>
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-gray-900">
                  Register as Seller / Supplier
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  For manufacturers, factories, brand owners, and wholesale merchants looking to scale exports and domestic sales.
                </p>
              </div>

              <ul className="text-xs text-gray-600 space-y-2 pt-2 border-t">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-[#eb1c24] shrink-0" />
                  <span>Setup your digital showroom & catalog</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-[#eb1c24] shrink-0" />
                  <span>Quote directly on live buyer RFQs</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-[#eb1c24] shrink-0" />
                  <span>Download verified buyer lead sheets (PDF)</span>
                </li>
              </ul>
            </div>

            <Link
              href="/auth/register-vendor"
              className="w-full py-3 bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition shadow-md"
            >
              <span>Continue as Supplier</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* Existing Account Link */}
        <div className="text-center text-xs text-gray-500 space-y-1">
          <p>
            Already have an account?{" "}
            <Link href="/auth/login" className="text-[#eb1c24] font-bold hover:underline">
              Log in here
            </Link>
          </p>
          <p className="text-[11px] text-gray-400">
            Registered buyers can upgrade to a Supplier profile at any time inside their profile settings.
          </p>
        </div>
      </div>
    </div>
  );
}
