"use client";

import React, { useState } from "react";
import { Check, Zap, Crown, Award, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const plans = [
    {
      id: "silver",
      name: "Silver Merchant",
      badge: "Starter",
      priceMonthly: 0,
      priceYearly: 0,
      productLimit: "10 Products / Photos",
      description: "Best for small business owners starting out in the B2B marketplace.",
      features: [
        "10 Products uploaded to shop",
        "Public Storefront with Logo & Address",
        "Standard Catalog Search Listing",
        "Buyer Contact Form Support",
      ],
      notIncluded: [
        "Inquiry / RFQ Timeline Access",
        "Direct Buyer Chat System",
        "Free Buyer Lead PDF Sheets",
        "Verified Merchant Badge",
      ],
      popular: false,
      btnText: "Current Default Plan",
      btnClass: "bg-gray-100 text-gray-800 hover:bg-gray-200",
    },
    {
      id: "gold",
      name: "Gold Merchant",
      badge: "Most Popular",
      priceMonthly: 999,
      priceYearly: 9990,
      productLimit: "30 Products / Photos",
      description: "Ideal for growing suppliers wanting steady buyer orders and RFQ leads.",
      features: [
        "30 Products uploaded to shop",
        "Access to RFQ / Inquiry Timeline",
        "Standard Monthly Buyer Leads Sheet (PDF)",
        "Direct Chat Negotiation with Buyers",
        "Gold Verified Supplier Badge",
        "Priority Customer Support",
      ],
      notIncluded: [
        "Instant Timeline Push Notifications",
        "Top Category Spotlight Banner",
      ],
      popular: true,
      btnText: "Upgrade to Gold",
      btnClass: "bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold",
    },
    {
      id: "platinum",
      name: "Platinum Merchant",
      badge: "Enterprise",
      priceMonthly: 2499,
      priceYearly: 24990,
      productLimit: "100 Products / Photos",
      description: "For manufacturers and large wholesalers looking for maximal volume orders.",
      features: [
        "100 Products uploaded to shop",
        "Full Instant Timeline Access (RFQ & Inquiries)",
        "Unlimited Downloadable Verified Buyer Leads (PDF)",
        "Direct WhatsApp & Phone Access on Leads",
        "Platinum VIP Verified Badge",
        "Featured on Homepage & Top Search Results",
        "Dedicated Account Manager",
      ],
      notIncluded: [],
      popular: false,
      btnText: "Upgrade to Platinum",
      btnClass: "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider">
            <Zap size={14} /> Merchant SaaS Subscriptions
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight">
            Scale Your B2B Wholesale Business
          </h1>
          <p className="text-base sm:text-lg text-gray-600">
            Choose a tier to expand your catalog, access live buyer inquiries on the RFQ timeline, and receive verified buyer leads delivered as PDF sheets.
          </p>

          {/* Toggle Monthly / Yearly */}
          <div className="pt-4 flex items-center justify-center gap-3">
            <span className={`text-sm font-semibold ${billingCycle === "monthly" ? "text-gray-900" : "text-gray-500"}`}>
              Monthly
            </span>
            <button
              onClick={() => setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")}
              className="w-14 h-8 bg-blue-600 rounded-full p-1 relative transition flex items-center"
            >
              <div
                className={`w-6 h-6 bg-white rounded-full shadow-md transform transition ${
                  billingCycle === "yearly" ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
            <span className={`text-sm font-semibold flex items-center gap-1.5 ${billingCycle === "yearly" ? "text-gray-900" : "text-gray-500"}`}>
              Yearly <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Save 20%</span>
            </span>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan) => {
            const price = billingCycle === "monthly" ? plan.priceMonthly : plan.priceYearly;

            return (
              <div
                key={plan.id}
                className={`relative bg-white rounded-3xl p-8 border transition flex flex-col justify-between ${
                  plan.popular
                    ? "border-amber-400 shadow-xl ring-2 ring-amber-400/20"
                    : "border-gray-200 shadow-sm hover:shadow-md"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-950 text-xs font-bold px-4 py-1 rounded-full shadow">
                    {plan.badge}
                  </div>
                )}

                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                      {plan.id === "platinum" ? (
                        <Crown className="text-purple-600" size={24} />
                      ) : (
                        <Award className={plan.id === "gold" ? "text-amber-500" : "text-gray-400"} size={24} />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{plan.description}</p>
                  </div>

                  <div className="border-b pb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl sm:text-4xl font-extrabold text-gray-900">
                        ৳ {price.toLocaleString()}
                      </span>
                      <span className="text-xs text-gray-500 font-medium">
                        / {billingCycle === "monthly" ? "month" : "year"}
                      </span>
                    </div>
                    <div className="mt-2 text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md inline-block">
                      📦 Capacity: {plan.productLimit}
                    </div>
                  </div>

                  {/* Features List */}
                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      What's Included
                    </p>
                    <ul className="space-y-2.5">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-gray-700">
                          <Check className="text-green-600 shrink-0 mt-0.5" size={14} />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {plan.notIncluded.length > 0 && (
                      <div className="pt-2 border-t">
                        <ul className="space-y-2">
                          {plan.notIncluded.map((feature, idx) => (
                            <li key={idx} className="text-xs text-gray-400 line-through">
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-8">
                  <button
                    onClick={() => alert(`Upgrading shop to ${plan.name}... Redirecting to payment.`)}
                    className={`w-full py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition ${plan.btnClass}`}
                  >
                    <span>{plan.btnText}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Feature Comparison Box */}
        <div className="bg-white rounded-2xl border p-8 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">
            How The B2B Lead Delivery System Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="p-4 rounded-xl bg-slate-50 space-y-2">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center mx-auto text-sm">
                1
              </div>
              <h4 className="font-bold text-sm text-gray-800">We Run Buyer Ads</h4>
              <p className="text-xs text-gray-500">
                We continuously run digital marketing campaigns to register real bulk buyers and wholesalers.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 space-y-2">
              <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 font-bold flex items-center justify-center mx-auto text-sm">
                2
              </div>
              <h4 className="font-bold text-sm text-gray-800">Admin Filters & Verifies</h4>
              <p className="text-xs text-gray-500">
                Admins group verified buyers by category into professional printable PDF lead packages.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 space-y-2">
              <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 font-bold flex items-center justify-center mx-auto text-sm">
                3
              </div>
              <h4 className="font-bold text-sm text-gray-800">Delivered to Subscribed Merchants</h4>
              <p className="text-xs text-gray-500">
                Gold & Platinum merchants download the PDF lead sheets and close deals with buyers directly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
