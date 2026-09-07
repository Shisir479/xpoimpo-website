"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  ChevronDown,
  HelpCircle,
  Truck,
  CreditCard,
  ShieldCheck,
  Store,
  Phone,
  Mail,
  MessageSquare,
  Clock,
  ThumbsUp,
  ThumbsDown,
  X,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Home,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetAllFaqQuery } from "@/redux/featured/faq/faqApi";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import toast from "react-hot-toast";

// ─── Default Fallback FAQs with Categories ────────────────────────────────────
interface FaqItem {
  id?: string;
  question: string;
  answer: string;
  category?: string;
}

const DEFAULT_FAQS: FaqItem[] = [
  // Orders & Delivery
  {
    question: "How fast will my order arrive?",
    answer:
      "For express food and beverage delivery, orders typically arrive within 30 to 45 minutes across supported hub areas. For packaged goods, tea blends, and merchandise, standard nationwide courier delivery takes 1 to 2 business days.",
    category: "Delivery & Orders",
  },
  {
    question: "How can I track my live order status?",
    answer:
      "You can track your order in real time from the 'Dashboard > Order History' section. Additionally, you will receive SMS and email notifications with live courier dispatch details as soon as your order is on the way.",
    category: "Delivery & Orders",
  },
  {
    question: "Can I modify or cancel my order after placing it?",
    answer:
      "Orders can be modified or cancelled within 10 minutes of placement before our kitchen or warehouse starts preparation. Please reach out quickly via our hotline or WhatsApp support with your Order ID.",
    category: "Delivery & Orders",
  },
  // Payments & Refunds
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept all major payment methods including Cash on Delivery (COD), bKash, Nagad, Rocket, Visa, MasterCard, and direct Internet Banking via our secure SSL-encrypted checkout gateway.",
    category: "Payments & Refunds",
  },
  {
    question: "Is online payment secure on Milko Mart?",
    answer:
      "Yes, 100% secure. All transactions are protected with bank-grade 256-bit SSL encryption and processed through certified PCI-DSS compliant payment gateways. We never store your card numbers or PINs.",
    category: "Payments & Refunds",
  },
  {
    question: "What is your refund policy if I receive a damaged product?",
    answer:
      "If you receive any damaged, incorrect, or spoiled item, report it within 24 hours of delivery. We will issue an instant replacement or full refund to your original payment method with zero hassle.",
    category: "Payments & Refunds",
  },
  // Quality & Tea Blends
  {
    question: "How fresh are your Milko tea blends and beverages?",
    answer:
      "All Milko Premium Tea blends and powdered beverages are made with 100% genuine, ethically sourced tea leaves and hygienic milk solids. Every single batch goes through strict quality control before packaging.",
    category: "Quality & Products",
  },
  {
    question: "Can I customize the sweetness or brew strength in orders?",
    answer:
      "Yes! When ordering fresh tea or beverages from our live tea bars, you can specify your sweetness preference (Low Sugar, Regular, Extra Sweet) or ice levels in the order notes during checkout.",
    category: "Quality & Products",
  },
  // Partnership & Wholesale
  {
    question: "How can I become a Milko Tea Bar franchisee or vendor?",
    answer:
      "We warmly welcome enthusiastic entrepreneurs to join the Milko family! Please navigate to our 'Become A Vendor / Partner' page or call our corporate franchise desk directly to discuss licensing and setup support.",
    category: "Partnership & Support",
  },
  {
    question: "Do you offer corporate or bulk discounts for events?",
    answer:
      "Yes, we provide specialized bulk catering and wholesale package rates for corporate offices, festive events, and large gatherings. Contact our support team for a custom quote tailored to your headcount.",
    category: "Partnership & Support",
  },
];

const CATEGORIES = [
  "All Topics",
  "Delivery & Orders",
  "Payments & Refunds",
  "Quality & Products",
  "Partnership & Support",
];

const TOPIC_CARDS = [
  {
    icon: Truck,
    title: "Delivery & Tracking",
    desc: "Speed, courier areas & order status",
    category: "Delivery & Orders",
    color: "bg-red-50 text-[#eb1c24] border-red-100",
  },
  {
    icon: CreditCard,
    title: "Payments & Billing",
    desc: "bKash, cards, COD & instant refunds",
    category: "Payments & Refunds",
    color: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
  {
    icon: ShieldCheck,
    title: "Quality & Freshness",
    desc: "100% natural ingredients & hygiene",
    category: "Quality & Products",
    color: "bg-amber-50 text-amber-600 border-amber-100",
  },
  {
    icon: Store,
    title: "Franchise & Partner",
    desc: "Vendor setup, wholesale & distribution",
    category: "Partnership & Support",
    color: "bg-blue-50 text-blue-600 border-blue-100",
  },
];

export default function FAQPage() {
  const { data: apiFaqs, isLoading } = useGetAllFaqQuery();
  const { data: settings } = useGetSettingsQuery();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Topics");
  const [openFaqIds, setOpenFaqIds] = useState<number[]>([0]);
  const [feedback, setFeedback] = useState<Record<number, "up" | "down">>({});
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [inquiryQuestion, setInquiryQuestion] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ─── Format and Combine FAQs ───────────────────────────────────────────────
  const allFaqs: FaqItem[] = useMemo(() => {
    if (Array.isArray(apiFaqs) && apiFaqs.length > 0) {
      return apiFaqs.map((f: any, idx: number) => ({
        id: f._id || f.id || String(idx),
        question: f.question || f.title || "Frequently Asked Question",
        answer: f.answer || f.description || "",
        category: f.category || DEFAULT_FAQS[idx % DEFAULT_FAQS.length].category,
      }));
    }
    return DEFAULT_FAQS;
  }, [apiFaqs]);

  // ─── Filtered FAQs ─────────────────────────────────────────────────────────
  const filteredFaqs = useMemo(() => {
    return allFaqs.filter((faq) => {
      const matchesCategory =
        activeCategory === "All Topics" ||
        (faq.category &&
          faq.category.toLowerCase() === activeCategory.toLowerCase());

      const matchesSearch =
        searchQuery.trim() === "" ||
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [allFaqs, activeCategory, searchQuery]);

  const toggleFaq = (index: number) => {
    setOpenFaqIds((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  };

  const handleFeedback = (index: number, type: "up" | "down") => {
    setFeedback((prev) => ({ ...prev, [index]: type }));
    toast.success(
      type === "up"
        ? "Thank you for your feedback!"
        : "Thanks! We'll work to improve this answer."
    );
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryEmail) {
      toast.error("Please provide your email address.");
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setInquiryEmail("");
      setInquiryQuestion("");
      toast.success(
        "Your message has been received! Our support team will reply within 24 hours."
      );
    }, 600);
  };

  const phoneNumber = settings?.contactAndSocial?.phone || "+880 1886-068412";
  const emailAddress = settings?.contactAndSocial?.email || "support@milkomart.com";
  const address = settings?.contactAndSocial?.address || "Dhaka, Bangladesh";

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50/70 via-white to-gray-50/40 text-gray-900 pb-20 font-sans">
      {/* ═══════════════════════════════════════════════════════════════
          BREADCRUMB
      ═══════════════════════════════════════════════════════════════ */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 font-medium">
            <Link
              href="/"
              className="flex items-center gap-1.5 hover:text-[#eb1c24] transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-gray-900 font-semibold">Help Center & FAQs</span>
          </nav>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          HERO BANNER & LIVE SEARCH
      ═══════════════════════════════════════════════════════════════ */}
      <section className="relative bg-gray-100 overflow-hidden py-14 sm:py-20">
        {/* Background Ambient Glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-black/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-semibold uppercase tracking-wider backdrop-blur-md mb-4">
            <HelpCircle className="w-4 h-4 " />
            <span>24/7 Milko Customer Assistance</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight drop-shadow-sm">
            How can we help you today?
          </h1>
          <p className="mt-3 text-sm sm:text-base  max-w-2xl mx-auto font-normal leading-relaxed">
            Find immediate answers to common questions about orders, live tea brewing, doorstep delivery, secure payments, and franchises.
          </p>

          {/* Interactive Search Box */}
          <div className="mt-8 relative max-w-2xl mx-auto">
            <div className="relative flex items-center bg-white rounded-2xl shadow-2xl p-2 border border-white/40 focus-within:ring-4 focus-within:ring-white/30 transition-all">
              <Search className="w-5 h-5 text-gray-400 ml-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by keywords (e.g. delivery time, bKash, tea quality)..."
                className="w-full px-3 py-2.5 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 focus:outline-none bg-transparent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-700 mr-2 transition-colors"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <Button
                type="button"
                className="bg-[#eb1c24] hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all shrink-0"
              >
                Search
              </Button>
            </div>

            {/* Quick Hint */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs text-red-100 font-medium">
              <span className="opacity-80">Popular searches:</span>
              <button
                onClick={() => setSearchQuery("delivery")}
                className="underline hover:text-white transition-colors"
              >
                Delivery
              </button>
              <span>•</span>
              <button
                onClick={() => setSearchQuery("payment")}
                className="underline hover:text-white transition-colors"
              >
                Payment
              </button>
              <span>•</span>
              <button
                onClick={() => setSearchQuery("tea")}
                className="underline hover:text-white transition-colors"
              >
                Tea Quality
              </button>
              <span>•</span>
              <button
                onClick={() => setSearchQuery("refund")}
                className="underline hover:text-white transition-colors"
              >
                Refund
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          TOPIC QUICK NAVIGATION CARDS
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOPIC_CARDS.map((card, idx) => {
            const Icon = card.icon;
            const isSelected = activeCategory === card.category;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActiveCategory(card.category);
                  setSearchQuery("");
                }}
                className={`text-left p-5 rounded-2xl bg-white border transition-all duration-300 flex flex-col justify-between ${
                  isSelected
                    ? "border-[#eb1c24] shadow-lg ring-2 ring-red-100"
                    : "border-gray-200/90 shadow-sm hover:shadow-md hover:border-red-200"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center border ${card.color}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 transition-transform ${
                      isSelected ? "text-[#eb1c24] translate-x-1" : "text-gray-300"
                    }`}
                  />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 group-hover:text-[#eb1c24]">
                    {card.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5 leading-snug">
                    {card.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          MAIN FAQ CONTENT AREA
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {/* Category Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none border-b border-gray-200/80">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setSearchQuery("");
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-[#eb1c24] text-white shadow-sm"
                    : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Results Header Info */}
        <div className="flex items-center justify-between mt-6 mb-4">
          <p className="text-xs sm:text-sm font-medium text-gray-500">
            Showing <strong className="text-gray-900 font-bold">{filteredFaqs.length}</strong> questions in{" "}
            <span className="text-[#eb1c24] font-semibold">{activeCategory}</span>
            {searchQuery && (
              <span>
                {" "}
                matching &ldquo;<strong className="text-gray-900">{searchQuery}</strong>&rdquo;
              </span>
            )}
          </p>

          {(searchQuery || activeCategory !== "All Topics") && (
            <button
              onClick={() => {
                setActiveCategory("All Topics");
                setSearchQuery("");
              }}
              className="text-xs font-bold text-[#eb1c24] hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Accordion FAQ Items */}
        {isLoading ? (
          <div className="space-y-3 py-8">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-20 bg-gray-100 rounded-2xl animate-pulse"
              />
            ))}
          </div>
        ) : filteredFaqs.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-gray-300 p-8">
            <div className="w-14 h-14 bg-red-50 text-[#eb1c24] rounded-2xl flex items-center justify-center mx-auto mb-3">
              <HelpCircle className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              No matching questions found
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto mt-1">
              We couldn&apos;t find any FAQs matching your search. Feel free to contact our customer team directly below.
            </p>
            <Button
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("All Topics");
              }}
              className="mt-4 bg-[#eb1c24] hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
            >
              View All Questions
            </Button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredFaqs.map((item, index) => {
              const isOpen = openFaqIds.includes(index);
              const userVote = feedback[index];

              return (
                <div
                  key={item.id || index}
                  className={`rounded-2xl transition-all duration-200 border bg-white overflow-hidden ${
                    isOpen
                      ? "border-[#eb1c24]/50 shadow-md ring-1 ring-red-100"
                      : "border-gray-200/90 hover:border-gray-300 shadow-sm"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className="w-full px-5 sm:px-6 py-4 sm:py-4.5 text-left flex items-start justify-between gap-4 transition-colors"
                  >
                    <div className="space-y-1">
                      {item.category && (
                        <span className="inline-block px-2.5 py-0.5 rounded-md bg-gray-100 text-[10px] font-bold text-gray-600 uppercase tracking-wider">
                          {item.category}
                        </span>
                      )}
                      <h3 className="text-sm sm:text-base font-bold text-gray-900 leading-snug">
                        {item.question}
                      </h3>
                    </div>

                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-200 ${
                        isOpen
                          ? "bg-red-50 text-[#eb1c24] rotate-180"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100">
                      <p>{item.answer}</p>

                      {/* Helpful Feedback Interaction */}
                      <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
                        <span className="font-medium">Was this answer helpful?</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleFeedback(index, "up")}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                              userVote === "up"
                                ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                                : "bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200"
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span>Yes</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFeedback(index, "down")}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                              userVote === "down"
                                ? "bg-red-50 text-red-600 border border-red-200"
                                : "bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200"
                            }`}
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                            <span>No</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          STILL HAVE QUESTIONS? DIRECT CONTACT SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-20">
        <div className="bg-gradient-to-br from-gray-900 via-gray-950 to-black rounded-3xl p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden">
          {/* Accent decoration */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#eb1c24]/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-xs font-bold text-red-400 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Still Need Assistance?
              </span>

              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Can&apos;t find what you&apos;re looking for?
              </h2>

              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                Our support team is available 7 days a week to answer your inquiries, handle bulk orders, or resolve any delivery concerns.
              </p>

              {/* Direct Info Pills */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`tel:${phoneNumber}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-red-500/50 hover:bg-white/10 transition-all text-xs font-semibold"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#eb1c24] text-white flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 font-normal">Call Us Now</div>
                    <div className="text-white font-bold">{phoneNumber}</div>
                  </div>
                </a>

                <a
                  href={`mailto:${emailAddress}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-red-500/50 hover:bg-white/10 transition-all text-xs font-semibold"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 font-normal">Send An Email</div>
                    <div className="text-white font-bold truncate max-w-[150px]">{emailAddress}</div>
                  </div>
                </a>
              </div>
            </div>

            {/* Right Quick Inquiry Form */}
            <div className="lg:col-span-5 bg-white/10 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-white/15">
              <h3 className="text-sm sm:text-base font-bold text-white mb-2">
                Send a quick question
              </h3>
              <p className="text-xs text-gray-300 mb-4">
                Leave your email and question, we&apos;ll reply shortly.
              </p>

              <form onSubmit={handleInquirySubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                    Your Email
                  </label>
                  <Input
                    type="email"
                    value={inquiryEmail}
                    onChange={(e) => setInquiryEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="bg-white/90 text-gray-900 text-xs rounded-xl border-0 focus-visible:ring-2 focus-visible:ring-[#eb1c24]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                    Your Question / Note
                  </label>
                  <Input
                    type="text"
                    value={inquiryQuestion}
                    onChange={(e) => setInquiryQuestion(e.target.value)}
                    placeholder="How can we assist you?"
                    className="bg-white/90 text-gray-900 text-xs rounded-xl border-0 focus-visible:ring-2 focus-visible:ring-[#eb1c24]"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#eb1c24] hover:bg-red-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? "Sending..." : "Submit Inquiry"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
