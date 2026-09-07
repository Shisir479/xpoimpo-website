"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  Home,
  ChevronRight,
  Send,
  HelpCircle,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetAllTermsQuery } from "@/redux/featured/terms/termsApi";
import toast from "react-hot-toast";

type Section = {
  _id: string;
  name: string;
  description: string;
  type?: string;
  issuedBy?: string;
  isApproved?: boolean;
};

export default function TermsAndConditions() {
  const { data: termsData, error, isLoading } = useGetAllTermsQuery();
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sections: Section[] = useMemo(() => {
    if (Array.isArray(termsData)) return termsData;
    return [];
  }, [termsData]);

  // Auto-select first section
  useEffect(() => {
    if (sections.length > 0 && !activeSectionId) {
      setActiveSectionId(sections[0]._id);
    }
  }, [sections, activeSectionId]);

  const activeSection = useMemo(() => {
    if (!sections.length) return null;
    return sections.find((sec) => sec._id === activeSectionId) || sections[0];
  }, [sections, activeSectionId]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsSubmitting(false);
    toast.success("Thank you! We'll get back to you soon.");
    setEmail("");
  };

  return (
    <div className="min-h-screen bg-[#fdfdfd] pb-16">
      {/* ═══════════════════════════════════════════════════════════════
          BREADCRUMB & PAGE HEADER
      ═══════════════════════════════════════════════════════════════ */}
      <div className="bg-white border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
            <Link href="/" className="flex items-center gap-1 hover:text-[#eb1c24] transition-colors">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-semibold text-gray-800">Terms & Conditions</span>
          </div>

          {/* Title & Subtitle */}
          <div className="max-w-3xl">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="p-2 bg-red-50 text-[#eb1c24] rounded-lg">
                <FileText className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 tracking-tight font-sans">
                Terms & Conditions
              </h1>
            </div>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed">
              Please review the terms that govern your use of Milko Mart. By accessing or using our website and services, you acknowledge and agree to these terms.
            </p>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          MAIN CONTENT AREA (Sidebar Navigation + Policy Reader)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-pulse">
            <div className="lg:col-span-4 bg-white p-5 rounded-xl border border-gray-200 h-64" />
            <div className="lg:col-span-8 bg-white p-8 rounded-xl border border-gray-200 h-96" />
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl border border-red-100 p-8 text-center max-w-lg mx-auto space-y-3">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
            <h3 className="text-base font-bold text-gray-900">Failed to load Terms and Conditions</h3>
            <p className="text-xs text-gray-500">Please check your internet connection and try again.</p>
          </div>
        ) : sections.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center max-w-lg mx-auto space-y-2">
            <ShieldCheck className="w-10 h-10 text-gray-400 mx-auto" />
            <h3 className="text-base font-bold text-gray-900">No Terms Available</h3>
            <p className="text-xs text-gray-500">The terms and conditions will be updated shortly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* ── LEFT NAVIGATION SIDEBAR (4 Columns) ── */}
            <aside className="lg:col-span-4 bg-white rounded-xl border border-gray-200/90 p-4 shadow-2xs sticky top-24">
              <div className="border-b border-gray-100 pb-3 mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 px-2">
                  Table of Contents
                </h3>
              </div>

              {/* Navigation Links */}
              <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 no-scrollbar">
                {sections.map((sec, idx) => {
                  const isActive = activeSection?._id === sec._id;

                  return (
                    <button
                      key={sec._id}
                      onClick={() => setActiveSectionId(sec._id)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left text-xs sm:text-sm font-semibold transition-all duration-200 shrink-0 lg:shrink cursor-pointer w-auto lg:w-full ${
                        isActive
                          ? "bg-[#eb1c24] text-white shadow-xs font-bold"
                          : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="truncate">{sec.name}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* ── RIGHT POLICY DETAIL CONTENT (8 Columns) ── */}
            <main className="lg:col-span-8 bg-white rounded-xl border border-gray-200/90 p-6 sm:p-8 lg:p-10 shadow-2xs">
              {activeSection ? (
                <div className="space-y-6">
                  {/* Section Title & Tag */}
                  <div className="border-b border-gray-100 pb-4">
                    <span className="text-xs font-bold text-[#eb1c24] tracking-wide uppercase">
                      Section {sections.findIndex((s) => s._id === activeSection._id) + 1} of {sections.length}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight mt-1 font-sans">
                      {activeSection.name}
                    </h2>
                  </div>

                  {/* Section Description / Body Text */}
                  <div className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed whitespace-pre-line space-y-4">
                    {activeSection.description}
                  </div>

                  {/* Trust Footer inside card */}
                  <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5 font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Official Milko Mart Policy
                    </span>
                    <span>Last updated: {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500">Select a section from the left to view details.</p>
              )}
            </main>

          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            BOTTOM CONTACT & INQUIRY CARD
        ═══════════════════════════════════════════════════════════════ */}
        <div className="mt-12 bg-white rounded-2xl border border-gray-200/90 p-6 sm:p-8 md:p-10 max-w-2xl mx-auto text-center shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-[#eb1c24] flex items-center justify-center mx-auto">
            <HelpCircle className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 font-sans">
              Have any other questions or concerns?
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
              Feel free to reach out to our legal and support team. We&apos;ll get back to you promptly.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleEmailSubmit} className="flex flex-col sm:flex-row items-center gap-2.5 max-w-md mx-auto pt-2">
            <Input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 bg-gray-50 border-gray-300 text-xs sm:text-sm h-11 rounded-lg focus:border-[#eb1c24] focus:ring-[#eb1c24]"
              required
            />
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto h-11 px-6 bg-[#eb1c24] hover:bg-[#d0171f] text-white text-xs sm:text-sm font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              {isSubmitting ? (
                "Sending..."
              ) : (
                <>
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" />
                </>
              )}
            </Button>
          </form>
        </div>

      </div>
    </div>
  );
}
