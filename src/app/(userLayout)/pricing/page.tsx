"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Users,
  Headphones,
  HelpCircle,
  MessageCircle,
  ChevronDown,
  Zap,
} from "lucide-react";
import Link from "next/link";

const WHY_CHOOSE_CARDS = [
  {
    icon: Users,
    title: "Direct B2B Buyer Network",
    description:
      "Connect directly with thousands of verified retailers, corporate buyers, and wholesalers across the country without middlemen.",
    badge: "High Demand",
  },
  {
    icon: TrendingUp,
    title: "Priority Search Visibility",
    description:
      "Paid tier merchants rank higher in search results and category pages, giving your products up to 5x more daily views.",
    badge: "5x More Reach",
  },
  {
    icon: ShieldCheck,
    title: "Verified Merchant Badge",
    description:
      "Build instant trust with a verified supplier badge on your storefront and product listings to close bulk deals faster.",
    badge: "Trusted Seller",
  },
  {
    icon: Headphones,
    title: "Dedicated Growth Support",
    description:
      "Get priority onboarding, catalog setup assistance, and dedicated account management to scale your wholesale business.",
    badge: "24/7 Support",
  },
];

const FAQS = [
  {
    q: "Does RongMaya charge any commission on my sales?",
    a: "No! You pay a transparent yearly membership fee based on your chosen tier. All direct B2B inquiries and wholesale orders you close belong 100% to you.",
  },
  {
    q: "Can I upgrade my membership plan later?",
    a: "Yes, you can upgrade to a higher tier anytime as your product catalog grows. You will only need to pay the adjusted difference for the remaining period.",
  },
  {
    q: "How do wholesale buyers contact me?",
    a: "Buyers can send direct bulk inquiries, request quotes (RFQ), or view your verified business contact details straight from your product and storefront pages.",
  },
  {
    q: "What happens when my yearly plan expires?",
    a: "We notify you in advance before expiry. If you choose not to renew, your account automatically moves to the Free tier without deleting your store data.",
  },
];

export default function PricingPage() {
  const [tiers, setTiers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";

  useEffect(() => {
    const fetchTiers = async () => {
      try {
        const res = await fetch(`${baseUrl}/vendor-tiers?active=true`);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setTiers(json.data);
        }
      } catch {
        setTiers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTiers();
  }, [baseUrl]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50/40 via-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* 1. Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100/80 text-[#eb1c24] text-xs font-bold">
            <Sparkles size={14} />
            <span>RongMaya B2B Merchant Program</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
            Choose Your Yearly Merchant Plan
          </h1>
          <p className="text-sm text-gray-500">
            Grow your wholesale business on RongMaya. Unlock higher product
            limits, priority search placement, and direct B2B buyer inquiries.
          </p>
        </div>

        {/* 2. Pricing Tiers Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-96 bg-white rounded-2xl border border-gray-200 animate-pulse"
              />
            ))}
          </div>
        ) : tiers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-sm text-gray-500">
            No active membership tiers configured yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {tiers.map((tier, idx) => {
              const isPopular = idx === 1 || tier.slug === "gold";
              return (
                <div
                  key={tier._id || tier.slug}
                  className={`bg-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition duration-200 hover:-translate-y-1 ${
                    isPopular
                      ? "border-2 border-[#eb1c24] shadow-lg relative"
                      : "border border-gray-200 shadow-sm hover:shadow-md"
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#eb1c24] text-white text-[10px] font-extrabold uppercase tracking-wider">
                      Most Popular
                    </span>
                  )}

                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-2xl">{tier.badgeIcon || "⭐"}</span>
                        <h2 className="text-xl font-black text-gray-900 mt-1">
                          {tier.name}
                        </h2>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 text-[10px] font-bold uppercase">
                        Yearly
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 min-h-[32px]">
                      {tier.description || "Annual B2B supplier membership plan"}
                    </p>

                    <div className="pt-2 border-t border-gray-100">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-gray-900">
                          {Number(tier.price) === 0
                            ? "Free"
                            : `${tier.currency === "USD" ? "$" : "৳"}${Number(
                                tier.price
                              ).toLocaleString()}`}
                        </span>
                        {Number(tier.price) > 0 && (
                          <span className="text-xs font-semibold text-gray-500">
                            / Year
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-semibold text-[#eb1c24] mt-1">
                        Up to {tier.maxProducts} Products •{" "}
                        {tier.maxImagesPerProduct || 5} Images/Product
                      </p>
                    </div>

                    <ul className="space-y-2.5 pt-2 text-xs text-gray-700">
                      {(tier.features || []).map(
                        (feat: string, fIdx: number) => (
                          <li key={fIdx} className="flex items-start gap-2">
                            <Check
                              size={15}
                              className="text-emerald-600 shrink-0 mt-0.5"
                            />
                            <span>{feat}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  <Link
                    href={`/auth/register-vendor?tier=${tier.slug}`}
                    className={`mt-8 w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                      isPopular
                        ? "bg-[#eb1c24] hover:bg-[#c71118] text-white shadow-sm"
                        : "bg-gray-900 hover:bg-[#eb1c24] text-white"
                    }`}
                  >
                    <span>Get Started with {tier.name}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {/* 3. Social Proof / Quick Stats Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Sales Commission", value: "0%", sub: "Keep 100% of your profit" },
            { label: "Active B2B Buyers", value: "10K+", sub: "Verified wholesale network" },
            { label: "Buyer Inquiries", value: "5x", sub: "Faster leads on Gold & Pro" },
            { label: "Merchant Support", value: "24/7", sub: "Dedicated onboarding help" },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-gray-200/80 p-5 text-center shadow-sm"
            >
              <div className="text-2xl sm:text-3xl font-black text-[#eb1c24]">
                {stat.value}
              </div>
              <div className="text-xs font-bold text-gray-900 mt-1">
                {stat.label}
              </div>
              <div className="text-[11px] text-gray-500 mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* 4. Why Sell on RongMaya (Attraction Feature Cards) */}
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl font-black text-gray-900">
              Why Wholesale Suppliers Choose RongMaya
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Everything you need to showcase your factory or wholesale catalog
              and attract serious bulk buyers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_CHOOSE_CARDS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md hover:border-red-200 transition space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-red-50 text-[#eb1c24] flex items-center justify-center">
                      <Icon size={20} />
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                      {item.badge}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-extrabold text-gray-900">
                      {item.title}
                    </h3>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5. Frequently Asked Questions (Interactive Cards) */}
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#eb1c24]">
              <HelpCircle size={15} />
              <span>Got Questions?</span>
            </div>
            <h2 className="text-2xl font-black text-gray-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden transition"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-gray-50/70 transition"
                  >
                    <span className="text-xs sm:text-sm font-bold text-gray-900">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`text-gray-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#eb1c24]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-4 text-xs text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 6. Bottom Enterprise / Custom Help CTA Card */}
        <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-[#3a0d10] rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center md:text-left max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-red-300 text-[11px] font-bold">
              <Zap size={13} />
              <span>Large Factory or Custom Catalog?</span>
            </div>
            <h3 className="text-2xl font-black tracking-tight">
              Need a Custom Enterprise Plan or Onboarding Help?
            </h3>
            <p className="text-xs sm:text-sm text-gray-300">
              If you have 500+ wholesale products or need our team to upload
              your catalog for you, talk directly with our merchant onboarding
              specialists.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full md:w-auto">
            <Link
              href="/contact"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-md"
            >
              <MessageCircle size={15} />
              <span>Contact Sales Team</span>
            </Link>
            <Link
              href="/auth/register-vendor"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <span>Start Free Trial</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}