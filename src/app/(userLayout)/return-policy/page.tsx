"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Clock,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Phone,
  Mail,
  HelpCircle,
  ArrowRight,
  Home,
  ChevronRight,
  FileText,
  BadgeCheck,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import { Button } from "@/components/ui/button";

export default function ReturnPolicyPage() {
  const { data: settings, isLoading } = useGetSettingsQuery();

  const title =
    settings?.returnPolicy?.title || "Return & Refund Policy";
  const description =
    settings?.returnPolicy?.description ||
    "At Xpoimpo, transparent trade terms and buyer protection are core priorities. If a wholesale shipment arrives damaged, defective, or outside agreed specifications, we provide a clear return and resolution process.";

  const phoneNumber = settings?.contactAndSocial?.phone || "+1 (302) 555-0192";
  const emailAddress =
    settings?.contactAndSocial?.email || "support@xpoimpo.com";

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 pb-20 font-sans">
      {/* ═══════════════════════════════════════════════════════════════
          BREADCRUMB
      ═══════════════════════════════════════════════════════════════ */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-medium">
            <Link
              href="/"
              className="flex items-center gap-1.5 hover:text-slate-900 transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-semibold">
              Return & Refund Policy
            </span>
          </nav>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          CLEAN HERO HEADER (No Red Background)
      ═══════════════════════════════════════════════════════════════ */}
      <section className="bg-white border-b border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-slate-700" />
                <span>Buyer Protection Guarantee</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight">
                {title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Simple, fair, and transparent guidelines for order disputes, replacements, and refunds on Xpoimpo.
              </p>
            </div>

            {/* Quick Action Info Pill */}
            <div className="shrink-0 flex sm:flex-col gap-2.5 bg-slate-50 p-4 rounded-2xl border border-slate-200/90 shadow-sm">
              <div className="text-xs text-slate-500 font-medium">
                Need urgent assistance?
              </div>
              <a
                href={`tel:${phoneNumber}`}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 hover:text-red-600 transition-colors"
              >
                <Phone className="w-4 h-4 text-slate-700" />
                <span>{phoneNumber}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          POLICY SUMMARY TILES
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center mb-3">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              7 Days Return Window
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              Request a return or exchange within 7 days of order receipt.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center mb-3">
              <Wallet className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              100% Full Refund
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              Instant refund to your bKash, Nagad, Card, or original method.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center mb-3">
              <RefreshCw className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Doorstep Replacement
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              Free replacement dispatch for any damaged or wrong item.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center mb-3">
              <BadgeCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Zero Return Fee
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              No hidden deductions or restocking fees on verified claims.
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          MAIN CONTENT AREA
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Policy Document Card */}
          <div className="lg:col-span-8 space-y-6">
            {/* Dynamic Policy Box */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  OFFICIAL POLICY STATEMENT
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                  Our Quality & Return Commitment
                </h2>
              </div>

              {isLoading ? (
                <div className="space-y-3 py-4">
                  <div className="h-4 bg-slate-100 rounded w-full animate-pulse" />
                  <div className="h-4 bg-slate-100 rounded w-5/6 animate-pulse" />
                  <div className="h-4 bg-slate-100 rounded w-4/6 animate-pulse" />
                </div>
              ) : (
                <div className="bg-slate-50/80 rounded-xl p-5 sm:p-6 border border-slate-200/80">
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line font-medium">
                    {description}
                  </p>
                </div>
              )}

              {/* 3-Step Return Process */}
              <div className="pt-4 space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  How To Request A Return or Refund:
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 relative">
                    <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center mb-2.5">
                      1
                    </div>
                    <h4 className="text-xs font-bold text-slate-900">
                      Submit Request
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                      Contact us within 7 days via Dashboard, Hotline, or WhatsApp with your Order ID.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 relative">
                    <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center mb-2.5">
                      2
                    </div>
                    <h4 className="text-xs font-bold text-slate-900">
                      Item Inspection
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                      Our rider collects the item or we verify photo evidence for quick claim approval.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 relative">
                    <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center mb-2.5">
                      3
                    </div>
                    <h4 className="text-xs font-bold text-slate-900">
                      Instant Payout
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                      Refund is disbursed to your bKash, Nagad, Card, or replacement dispatched immediately.
                    </p>
                  </div>
                </div>
              </div>

              {/* Eligibility Checklist */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-base font-bold text-slate-900 mb-4">
                  Return Eligibility Guidelines
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Eligible Column */}
                  <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs uppercase tracking-wider mb-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Eligible for Return / Refund</span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-700">
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>Item delivered in damaged, leaky, or broken packaging.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>Expired, stale, or substandard food/beverage quality.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>Wrong item or missing items from the invoice.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>Unopened packaged tea/goods with original seals intact.</span>
                      </li>
                    </ul>
                  </div>

                  {/* Non-Eligible Column */}
                  <div className="p-4 rounded-xl bg-slate-100/70 border border-slate-200">
                    <div className="flex items-center gap-2 text-slate-800 font-bold text-xs uppercase tracking-wider mb-3">
                      <XCircle className="w-4 h-4 text-slate-500" />
                      <span>Non-Eligible Conditions</span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400 font-bold">•</span>
                        <span>Items consumed beyond normal sample tasting.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400 font-bold">•</span>
                        <span>Return claims initiated after 7 days of delivery.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400 font-bold">•</span>
                        <span>Items damaged due to improper customer storage.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400 font-bold">•</span>
                        <span>Promotional giveaway or clearance sale items.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Refund Timeline Table */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-base font-bold text-slate-900 mb-3">
                  Refund Processing Timelines
                </h3>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Payment Method</th>
                        <th className="px-4 py-3">Processing Duration</th>
                        <th className="px-4 py-3">Payout Destination</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      <tr>
                        <td className="px-4 py-3 font-semibold text-slate-900">bKash / Nagad / Rocket</td>
                        <td className="px-4 py-3 text-emerald-700 font-medium">Within 24 Hours</td>
                        <td className="px-4 py-3">Sender Mobile Wallet</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-semibold text-slate-900">Cash on Delivery (COD)</td>
                        <td className="px-4 py-3 text-emerald-700 font-medium">Instant Cash / Wallet</td>
                        <td className="px-4 py-3">Instant at Doorstep or Bank transfer</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-semibold text-slate-900">Debit / Credit Cards</td>
                        <td className="px-4 py-3 text-slate-600 font-medium">3 to 5 Business Days</td>
                        <td className="px-4 py-3">Issuing Bank Account</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar Support & FAQs */}
          <div className="lg:col-span-4 space-y-5">
            {/* Quick Contact Box */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                <HelpCircle className="w-4 h-4 text-emerald-400" />
                <span>Customer Help Desk</span>
              </div>
              <h3 className="text-lg font-bold text-white leading-snug">
                Have questions about your return?
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Our support team is active 7 days a week to review your claims and assist with instant refunds.
              </p>

              <div className="space-y-2.5 pt-2">
                <a
                  href={`tel:${phoneNumber}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all text-xs"
                >
                  <Phone className="w-4 h-4 text-white shrink-0" />
                  <div>
                    <div className="text-[10px] text-slate-400">Direct Hotline</div>
                    <div className="font-bold text-white">{phoneNumber}</div>
                  </div>
                </a>

                <a
                  href={`mailto:${emailAddress}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all text-xs"
                >
                  <Mail className="w-4 h-4 text-white shrink-0" />
                  <div>
                    <div className="text-[10px] text-slate-400">Support Email</div>
                    <div className="font-bold text-white truncate max-w-[190px]">{emailAddress}</div>
                  </div>
                </a>
              </div>

              <div className="pt-2">
                <Link href="/contact-us">
                  <Button className="w-full bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs py-2.5 rounded-xl shadow transition-all flex items-center justify-center gap-2">
                    <span>Open Support Ticket</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Quick Links Navigation */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Related Legal & Policies
              </h4>
              <div className="space-y-1.5 text-xs">
                <Link
                  href="/terms-conditions"
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-colors"
                >
                  <span>Terms & Conditions</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
                <Link
                  href="/privacy-policy"
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-colors"
                >
                  <span>Privacy Policy</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
                <Link
                  href="/faqs-page"
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-colors"
                >
                  <span>FAQs & Help Center</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}