"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  Users,
  Store,
  Leaf,
  ShieldCheck,
  Rocket,
  Smile,
  Heart,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  Award,
  ChevronRight,
  Home,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import { useGetAllCategoryQuery } from "@/redux/featured/category/categoryApi";
import { useGetAllFaqQuery } from "@/redux/featured/faq/faqApi";

// ─── Core Values Data ─────────────────────────────────────────────────────────
const CORE_VALUES = [
  {
    icon: ShieldCheck,
    title: "Quality & Safety",
    description:
      "Strict food safety standards, certified hygienic preparation, and tamper-proof packaging for every order.",
    color: "text-red-600 bg-red-50 border-red-100",
  },
  {
    icon: Leaf,
    title: "100% Fresh Ingredients",
    description:
      "Made-to-order beverages and food using premium, sustainably sourced ingredients directly from trusted farms.",
    color: "text-emerald-600 bg-emerald-50 border-emerald-100",
  },
  {
    icon: Rocket,
    title: "Superfast Delivery",
    description:
      "Quick preparation and prompt delivery network ensuring your orders arrive hot, crisp, and refreshing in 30-45 mins.",
    color: "text-blue-600 bg-blue-50 border-blue-100",
  },
  {
    icon: Smile,
    title: "Authentic Taste",
    description:
      "Time-honored recipes perfected with contemporary taste—delivering the genuine warmth of homemade flavors.",
    color: "text-amber-600 bg-amber-50 border-amber-100",
  },
];

// ─── Default Fallback FAQs ───────────────────────────────────────────────────
const FALLBACK_FAQS = [
  {
    question: "What products can I find at Rong Maya?",
    answer:
      "Rong Maya offers a wide selection of women's fashion, kids' clothing, footwear, cosmetics, accessories, and more. From everyday styles to special occasion wear, you can explore everything in one convenient place.",
  },
  {
    question: "How long does delivery usually take?",
    answer:
      "We deliver your favorite items within 30 to 45 minutes of order confirmation. Our dedicated riders use insulated delivery bags to keep cold drinks chilled and hot food steaming fresh.",
  },
  {
    question: "What sizes are available for women’s and kids’ clothing?",
    answer:
      "We offer a variety of sizes depending on the product. Women’s clothing generally comes in S, M, L, XL, and XXL, while kids’ clothing is available in different age-based and size options. Please check the individual product page for the exact available sizes and measurements.",
  },
  {
    question: "Can I exchange or return a product?",
    answer:
      "Yes, eligible products can be exchanged or returned according to our return policy. Items should generally be unused, unworn, and in their original condition with tags and packaging intact. Please contact our support team for assistance.",
  },
];

export default function AboutPage() {
  const { data: settings } = useGetSettingsQuery();
  const { data: products } = useGetAllProductsQuery();
  const { data: categories } = useGetAllCategoryQuery();
  const { data: faqsData } = useGetAllFaqQuery();

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // ─── Dynamic Counts ────────────────────────────────────────────────────────
  const totalProductsCount = Array.isArray(products) && products.length > 0 ? products.length : 150;
  const totalCategoriesCount = Array.isArray(categories) && categories.length > 0 ? categories.length : 20;

  // ─── Dynamic FAQs ──────────────────────────────────────────────────────────
  const faqs = useMemo(() => {
    if (Array.isArray(faqsData) && faqsData.length > 0) {
      return faqsData.map((f: any) => ({
        question: f.question || f.title || "FAQ Question",
        answer: f.answer || f.description || "FAQ Answer",
      }));
    }
    return FALLBACK_FAQS;
  }, [faqsData]);

  const contactPhone = settings?.contactAndSocial?.phone || "+880 1800-000000";
  const contactEmail = settings?.contactAndSocial?.email || "support@milkomart.com";
  const contactAddress = settings?.contactAndSocial?.address || "Dhaka, Bangladesh";

  return (
    <div className="w-full bg-white min-h-screen select-none">
      {/* ═══════════════════════════════════════════════════════════════
          1. BREADCRUMB & HERO SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFF5F5] via-[#FFF9F9] to-white border-b border-gray-100">
        {/* Background decorative circles */}
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-96 h-96 bg-red-100/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-80 h-80 bg-amber-100/40 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14 sm:pb-20 relative z-10">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-6">
            <Link href="/" className="flex items-center gap-1 hover:text-[#eb1c24] transition-colors">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-semibold text-gray-800">About Us</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              {/* Pill Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200/80 text-[#eb1c24] text-xs font-bold shadow-2xs">
                <span>ABOUT Rong Maya</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-black text-gray-950 tracking-tight leading-[1.12] font-sans">
                Fashion that makes <br />
                <span className="text-[#eb1c24]">every moment special.</span> to your door.
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base md:text-lg text-gray-600 max-w-2xl leading-relaxed font-normal mx-auto lg:mx-0">
                Discover stylish women’s fashion, adorable kids’ clothing, footwear, cosmetics, and accessories — carefully selected to bring quality, comfort, and confidence to every look.
              </p>

              {/* CTAs */}
              <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4">
                <Link href="/product-listing">
                  <Button className="h-12 px-7 bg-[#eb1c24] hover:bg-[#d0171f] text-white font-bold text-sm rounded-lg shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer">
                    <span>Explore Products</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </Link>

                <Link
                  href="https://admin.milkomart.com/auth/register"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="outline"
                    className="h-12 px-7 bg-white hover:bg-gray-50 border-gray-300 text-gray-800 font-bold text-sm rounded-lg shadow-xs transition-all cursor-pointer"
                  >
                    Partner With Us
                  </Button>
                </Link>
              </div>

              {/* Mini Highlights */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-gray-600 font-semibold border-t border-gray-200/70">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#eb1c24]" />
                  <span>100% Quality Certified</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#eb1c24]" />
                  <span>Prompt Home Delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#eb1c24]" />
                  <span>Best Market Prices</span>
                </div>
              </div>
            </div>

            {/* Right Visual Image Card */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="relative w-full max-w-[480px] aspect-square rounded-3xl overflow-hidden border border-gray-200 shadow-xl bg-amber-50/20 p-2 group">
                <Image
                  src="https://res.cloudinary.com/duqlhfshv/image/upload/v1789812988/ChatGPT_Image_Sep_19_2026_04_15_41_PM_de0s7b.png"
                  alt="Rong Maya refreshing drinks and treats"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  sizes="(max-width: 1024px) 100vw, 500px"
                  priority
                />

                {/* Floating Experience Badge */}
                <div className="absolute bottom-4 left-4 right-4 sm:right-auto bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl border border-gray-200/80 shadow-xl flex items-center gap-3 z-10">
                  <div className="w-10 h-10 rounded-xl bg-[#eb1c24] text-white flex items-center justify-center font-black text-sm shadow-sm">
                    5★
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900 leading-tight">
                      Trusted by 50,000+ Customers
                    </h4>
                    <p className="text-[11px] text-gray-500 font-medium">
                      Over 500,000+ orders served nationwide
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          2. DYNAMIC IMPACT NUMBERS & METRICS
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {/* Stat 1 */}
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/90 shadow-sm flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-3.5 hover:border-red-200 transition-all">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-[#eb1c24] flex items-center justify-center shrink-0">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                25+
              </div>
              <div className="text-xs sm:text-sm font-semibold text-gray-500 mt-0.5">
                Outlets & Hubs
              </div>
            </div>
          </div>

          {/* Stat 2 */}
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/90 shadow-sm flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-3.5 hover:border-red-200 transition-all">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                {totalProductsCount}+
              </div>
              <div className="text-xs sm:text-sm font-semibold text-gray-500 mt-0.5">
                Menu & Products
              </div>
            </div>
          </div>

          {/* Stat 3 */}
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/90 shadow-sm flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-3.5 hover:border-red-200 transition-all">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                50K+
              </div>
              <div className="text-xs sm:text-sm font-semibold text-gray-500 mt-0.5">
                Happy Customers
              </div>
            </div>
          </div>

          {/* Stat 4 */}
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-gray-200/90 shadow-sm flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-3.5 hover:border-red-200 transition-all">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                500K+
              </div>
              <div className="text-xs sm:text-sm font-semibold text-gray-500 mt-0.5">
                Orders Delivered
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          3. OUR STORY & HERITAGE
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Image Showcase */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative w-full max-w-[500px] aspect-square rounded-3xl overflow-hidden border border-gray-200 shadow-xl bg-gray-50 group">
              <Image
                src="https://res.cloudinary.com/duqlhfshv/image/upload/v1789813217/ChatGPT_Image_Sep_19_2026_04_20_09_PM_g6yw8t.png"
                alt="Rong Maya kitchen and preparation craftsmanship"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                sizes="(max-width: 1024px) 100vw, 600px"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/70 via-black/30 to-transparent text-white rounded-b-3xl">
                <span className="text-xs font-bold uppercase tracking-wider text-red-300">
                  Our Mission
                </span>
                <p className="text-xs sm:text-sm font-medium mt-1 drop-shadow-sm">
                  &ldquo;Making delicious, hygienic food and beverage accessible to every doorstep.&rdquo;
                </p>
              </div>
            </div>
          </div>

          {/* Right Story Text */}
          <div className="lg:col-span-6 space-y-5">
            <div className="relative">
              <span className="text-xs font-bold text-[#eb1c24] tracking-widest uppercase font-sans">
                OUR JOURNEY
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-950 tracking-tight mt-1 font-sans">
                From a single street cart to a loved national brand.
              </h2>
            </div>

            <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
              Rong Maya began with a clear and honest vision: <strong className="text-gray-950 font-bold">everyone deserves authentic, high-quality, fresh refreshments without compromise</strong>. What started with local street carts serving crafted milk tea and signature drinks has today evolved into an expansive platform serving thousands of households daily.
            </p>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Today, Rong Maya delivers an extensive range of goods: from instant flavored drink powders and tea blends to mouth-watering crispy snacks, waffles, and household essentials. We source ingredients directly from ethical growers, maintain stringent kitchen cleanliness, and prioritize swift delivery.
            </p>

            {/* 3 Value bullets */}
            <div className="pt-2 space-y-2.5">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-red-100 text-[#eb1c24] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <p className="text-xs sm:text-sm text-gray-700">
                  <strong className="text-gray-900 font-bold">Uncompromising Quality:</strong> Certified ingredients & daily fresh production.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-red-100 text-[#eb1c24] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <p className="text-xs sm:text-sm text-gray-700">
                  <strong className="text-gray-900 font-bold">Community Centric:</strong> Supporting local vendors and empowering entrepreneurs.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-red-100 text-[#eb1c24] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <p className="text-xs sm:text-sm text-gray-700">
                  <strong className="text-gray-900 font-bold">Affordable Excellence:</strong> Premium flavors at reasonable everyday prices.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          4. OUR CORE VALUES (Interactive Cards)
      ═══════════════════════════════════════════════════════════════ */}
      <section className="bg-[#fcfcfd] border-y border-gray-200/70 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-[#eb1c24] tracking-widest uppercase">
              GUIDING PRINCIPLES
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-950 tracking-tight mt-1 font-sans">
              Our Core Values
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 mt-2">
              Four fundamental values guide every single recipe, order, and customer interaction.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {CORE_VALUES.map((val, idx) => {
              const IconComp = val.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-6 sm:p-7 rounded-2xl border border-gray-200/90 shadow-xs hover:shadow-md hover:border-red-200 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-110 ${val.color}`}
                    >
                      <IconComp className="w-6 h-6" />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900 font-sans">
                      {val.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                      {val.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          5. DYNAMIC FAQS ACCORDION
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-[#eb1c24] tracking-widest uppercase">
            COMMON INQUIRIES
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-950 tracking-tight mt-1 font-sans">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-gray-600 mt-2">
           Everything you need to know about shopping with Rong Maya.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq: any, index: number) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className="bg-white rounded-xl border border-gray-200/90 overflow-hidden shadow-2xs transition-all"
              >
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left font-bold text-sm sm:text-base text-gray-900 hover:text-[#eb1c24] transition-colors cursor-pointer"
                >
                  <span className="pr-4">{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-gray-400 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180 text-[#eb1c24]" : ""
                      }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3 animate-in fade-in duration-200">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          6. CONTACT INFO & ACTION BANNER
      ═══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="bg-gradient-to-r from-gray-900 via-gray-950 to-black text-white rounded-3xl p-8 sm:p-12 lg:p-14 shadow-2xl relative overflow-hidden">
          {/* Decorative Red Accent Orb */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-[#eb1c24]/30 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Texts */}
            <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">
                READY TO TASTE THE DIFFERENCE?
              </span>
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight font-sans">
                Experience fresh beverages and treats today.
              </h3>
              <p className="text-xs sm:text-sm md:text-base text-gray-300 max-w-lg leading-relaxed">
                Order online for quick doorstep delivery or visit our nearest Rong Maya outlet. Quality and taste guaranteed in every sip.
              </p>

              {/* Contact Icons Bar */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-xs text-gray-300 font-medium">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#eb1c24]" />
                  <span>{contactPhone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#eb1c24]" />
                  <span>{contactEmail}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#eb1c24]" />
                  <span>{contactAddress}</span>
                </div>
              </div>
            </div>

            {/* Right Buttons */}
            <div className="lg:col-span-5 flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-3.5">
              <Link href="/product-listing" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto h-12 px-7 bg-[#eb1c24] hover:bg-[#d0171f] text-white font-bold text-sm rounded-lg shadow-lg cursor-pointer">
                  Order Online
                </Button>
              </Link>
              <Link href="/contact-us" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto h-12 px-7 bg-white/10 hover:bg-white/20 border-white/20 text-white font-bold text-sm rounded-lg cursor-pointer"
                >
                  Contact Support
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// Small Check icon helper
function Check(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={3}
        d="M5 13l4 4L19 7"
      />
    </svg>
  );
}