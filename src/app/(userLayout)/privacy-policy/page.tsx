"use client";

import Link from "next/link";
import {
  Lock,
  ShieldCheck,
  Eye,
  UserCheck,
  KeyRound,
  FileCheck,
  Server,
  Phone,
  Mail,
  HelpCircle,
  ArrowRight,
  Home,
  ChevronRight,
  Database,
  CheckCircle2,
} from "lucide-react";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import { Button } from "@/components/ui/button";

export default function PrivacyPolicyPage() {
  const { data: settings, isLoading } = useGetSettingsQuery();

  const title =
    settings?.privacyPolicy?.title || "Privacy & Data Protection Policy";
  const description =
    settings?.privacyPolicy?.description ||
    "At Xpoimpo, we prioritize the protection and confidentiality of your business and account information. This Privacy Policy details how we collect, use, and safeguard your data when you browse wholesale catalogs, submit RFQs, or manage your supplier storefront.";

  const phoneNumber =
    settings?.contactAndSocial?.phone || "+1 (302) 555-0192";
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
            <span className="text-slate-900 font-semibold">Privacy Policy</span>
          </nav>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          CLEAN HERO HEADER
      ═══════════════════════════════════════════════════════════════ */}
      <section className="bg-white border-b border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-wider">
                <Lock className="w-4 h-4 text-slate-700" />
                <span>Data Security & Trust</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight">
                {title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Clear and transparent information regarding your business data rights, encryption standards, and platform safety on Xpoimpo.
              </p>
            </div>

            {/* Quick Action Info Pill */}
            <div className="shrink-0 flex sm:flex-col gap-2.5 bg-slate-50 p-4 rounded-2xl border border-slate-200/90 shadow-sm">
              <div className="text-xs text-slate-500 font-medium">
                Privacy or Data Inquiry?
              </div>
              <a
                href={`mailto:${emailAddress}`}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 hover:text-red-600 transition-colors truncate max-w-[220px]"
              >
                <Mail className="w-4 h-4 text-slate-700 shrink-0" />
                <span className="truncate">{emailAddress}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          PRIVACY PILLAR TILES
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center mb-3">
              <KeyRound className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              256-Bit SSL Encryption
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              All communications and transactions are protected by bank-level security.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              No Third-Party Sharing
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              We never sell or rent your personal contact info to marketing agencies.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center mb-3">
              <Server className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              PCI-DSS Compliant
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              Card numbers and MFS PINs are never stored on our web servers.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center mb-3">
              <UserCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Full Data Control
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-snug">
              You can view, modify, or request deletion of your account at any time.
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
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  OFFICIAL PRIVACY STATEMENT
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                  Our Commitment to Data Protection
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

              {/* Section 1: Information We Collect */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base">
                  <Database className="w-4 h-4 text-slate-700" />
                  <h3>1. Information We Collect</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  To provide seamless ordering, fast delivery, and personalized customer care, we collect the following types of information:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <h4 className="text-xs font-bold text-slate-900">
                      Personal & Contact Details
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                      Full name, contact phone number, active email address, and physical delivery coordinates.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <h4 className="text-xs font-bold text-slate-900">
                      Transaction & Order History
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                      Items purchased, invoice records, payment method preferences, and delivery logs.
                    </p>
                  </div>
                </div>
              </div>

              {/* Section 2: How We Use Your Data */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base">
                  <FileCheck className="w-4 h-4 text-slate-700" />
                  <h3>2. How We Use Your Information</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  We process your data strictly to fulfill order commitments and enhance your shopping journey:
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong className="text-slate-900 font-semibold">Order Fulfillment:</strong> Processing payments, preparing freshly brewed beverages, and routing riders to your address.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong className="text-slate-900 font-semibold">Real-Time Notifications:</strong> Sending instant order confirmations, live delivery tracking links, and digital receipts via SMS & email.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong className="text-slate-900 font-semibold">Customer Support:</strong> Responding to inquiries, processing warranty/refund claims, and troubleshooting account issues.</span>
                  </li>
                </ul>
              </div>

              {/* Section 3: Cookies & Security */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base">
                  <Eye className="w-4 h-4 text-slate-700" />
                  <h3>3. Cookies & Session Storage</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  We utilize lightweight essential cookies and browser session storage to maintain your active shopping cart, retain login authentication securely, and remember preferred outlet locations. You can disable cookies in your browser settings at any time.
                </p>
              </div>

              {/* Section 4: Your Rights */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base">
                  <UserCheck className="w-4 h-4 text-slate-700" />
                  <h3>4. Your Data Protection Rights</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Under applicable digital consumer laws, you reserve complete authority over your information:
                </p>
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 text-xs text-slate-600 space-y-1.5">
                  <p>• You may edit your profile details and saved addresses directly in your <strong className="text-slate-800">User Dashboard</strong>.</p>
                  <p>• You may request complete deletion of your account and transaction history by contacting our privacy compliance desk.</p>
                  <p>• You can unsubscribe from promotional announcements with a single click in any newsletter.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar Support & Navigation */}
          <div className="lg:col-span-4 space-y-5">
            {/* Quick Contact Box */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                <HelpCircle className="w-4 h-4 text-emerald-400" />
                <span>Privacy & Security Desk</span>
              </div>
              <h3 className="text-lg font-bold text-white leading-snug">
                Questions about your data privacy?
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Contact our data security officers for data access requests, deletion assistance, or compliance questions.
              </p>

              <div className="space-y-2.5 pt-2">
                <a
                  href={`mailto:${emailAddress}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all text-xs"
                >
                  <Mail className="w-4 h-4 text-white shrink-0" />
                  <div>
                    <div className="text-[10px] text-slate-400">Privacy Officer Email</div>
                    <div className="font-bold text-white truncate max-w-[190px]">{emailAddress}</div>
                  </div>
                </a>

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
              </div>

              <div className="pt-2">
                <Link href="/contact-us">
                  <Button className="w-full bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs py-2.5 rounded-xl shadow transition-all flex items-center justify-center gap-2">
                    <span>Contact Privacy Desk</span>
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
                  href="/return-policy"
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-colors"
                >
                  <span>Return & Refund Policy</span>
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