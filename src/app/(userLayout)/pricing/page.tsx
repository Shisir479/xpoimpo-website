"use client";

import React, { useEffect, useState } from "react";
import { Check, ArrowRight, ShieldCheck, Globe, Headphones } from "lucide-react";
import Link from "next/link";

export default function PricingPage() {
  const [tiers, setTiers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
    <div className="min-h-screen bg-[#f8f9fa] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-2.5 max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-[#eb1c24]">
            Supplier Membership Plans
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Yearly Plans for Wholesale Suppliers
          </h1>
          <p className="text-sm text-gray-600">
            Select a membership tier to list your wholesale catalog, connect with B2B buyers, and respond to live RFQs.
          </p>
        </div>

        {/* Tiers Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-96 bg-white rounded-xl border border-gray-200 animate-pulse"
              />
            ))}
          </div>
        ) : tiers.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-sm text-gray-500">
            No active membership tiers configured yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {tiers.map((tier, idx) => {
              const isPopular = idx === 1 || tier.slug === "gold";
              return (
                <div
                  key={tier._id || tier.slug}
                  className={`bg-white rounded-xl p-6 flex flex-col justify-between ${
                    isPopular
                      ? "border-2 border-[#eb1c24] shadow-md relative"
                      : "border border-gray-200"
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-3 left-6 px-2.5 py-0.5 rounded bg-[#eb1c24] text-white text-[10px] font-bold uppercase tracking-wider">
                      Recommended
                    </span>
                  )}

                  <div className="space-y-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-bold text-gray-900">
                          {tier.name}
                        </h2>
                        <p className="text-xs text-gray-500 mt-1">
                          {tier.description || "Annual B2B supplier membership"}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-[10px] font-semibold uppercase shrink-0">
                        {tier.durationMonths ? `${tier.durationMonths} Mo` : "12 Mo"}
                      </span>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-extrabold text-gray-900 tabular-nums">
                          {Number(tier.price) === 0
                            ? "Free"
                            : `${tier.currency === "USD" ? "$" : "৳"}${Number(
                                tier.price
                              ).toLocaleString()}`}
                        </span>
                        {Number(tier.price) > 0 && (
                          <span className="text-xs text-gray-500 font-medium">
                            / {tier.durationMonths === 12 ? "year" : `${tier.durationMonths || 12} months`}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-gray-700 mt-1.5">
                        Up to {tier.maxProducts} products · {tier.maxImagesPerProduct || 5} images per product
                      </p>
                    </div>

                    <ul className="space-y-2.5 pt-2 border-t border-gray-100 text-xs text-gray-700">
                      {(tier.features || []).map((feat: string, fIdx: number) => (
                        <li key={fIdx} className="flex items-start gap-2">
                          <Check
                            size={14}
                            className="text-[#eb1c24] shrink-0 mt-0.5"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={`/auth/register-vendor?tier=${tier.slug}`}
                    className={`mt-8 w-full py-2.5 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 transition ${
                      isPopular
                        ? "bg-[#eb1c24] hover:bg-[#c71118] text-white"
                        : "bg-gray-900 hover:bg-gray-800 text-white"
                    }`}
                  >
                    <span>Select {tier.name}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {/* Highlights Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-red-50 text-[#eb1c24] flex items-center justify-center shrink-0">
              <ShieldCheck size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Verified B2B Trust</h3>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                Build credibility with corporate buyers through verified storefront badges and structured catalogs.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-red-50 text-[#eb1c24] flex items-center justify-center shrink-0">
              <Globe size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Direct Buyer RFQs</h3>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                Access live bulk buying requests and send competitive quotations directly without middlemen.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-red-50 text-[#eb1c24] flex items-center justify-center shrink-0">
              <Headphones size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Dedicated Onboarding</h3>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                Get fast storefront setup, category placement, and priority support as your business scales.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Frequently Asked Questions
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Everything you need to know about our annual supplier memberships.
              </p>
            </div>
            <Link
              href="/auth/register-vendor"
              className="text-xs font-bold text-[#eb1c24] hover:underline inline-flex items-center gap-1"
            >
              <span>Create Supplier Account</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-gray-50 border border-gray-100 space-y-1">
              <h4 className="font-semibold text-gray-900">
                How long is each supplier plan valid?
              </h4>
              <p className="text-gray-600 leading-relaxed">
                All paid supplier memberships are billed annually and remain active for 12 months from registration.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 border border-gray-100 space-y-1">
              <h4 className="font-semibold text-gray-900">
                Can I upgrade from the Free tier later?
              </h4>
              <p className="text-gray-600 leading-relaxed">
                Yes, you can start with the Free tier and upgrade to Gold or Platinum anytime as your catalog grows.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 border border-gray-100 space-y-1">
              <h4 className="font-semibold text-gray-900">
                What is included in RFQ access?
              </h4>
              <p className="text-gray-600 leading-relaxed">
                Free tier vendors can view buyer demand details, while higher tiers unlock full buyer contact info and quotation submission.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50 border border-gray-100 space-y-1">
              <h4 className="font-semibold text-gray-900">
                How quickly does my storefront go live?
              </h4>
              <p className="text-gray-600 leading-relaxed">
                Your wholesale storefront is activated immediately after registration so you can start listing products right away.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
