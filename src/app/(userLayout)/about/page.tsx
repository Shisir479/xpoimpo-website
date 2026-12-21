"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Package,
  Store,
  Layers,
  ShieldCheck,
  FileText,
  Truck,
  Check,
  ChevronDown,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  Home,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetSettingsQuery } from "@/redux/featured/settings/settingsApi";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import { useGetAllCategoryQuery } from "@/redux/featured/category/categoryApi";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";
import { useGetAllFaqQuery } from "@/redux/featured/faq/faqApi";

const B2B_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Verified Suppliers & Factories",
    description:
      "Every storefront goes through supplier onboarding and verification so buyers know exactly which manufacturer or distributor they are dealing with.",
  },
  {
    icon: Package,
    title: "Transparent MOQ & Bulk Terms",
    description:
      "Product listings display clear Minimum Order Quantities (MOQ), wholesale pricing, and supply capacity upfront to speed up procurement decisions.",
  },
  {
    icon: FileText,
    title: "Direct RFQ & Quotation System",
    description:
      "Need custom specs or volume discounts? Post a Buying Request (RFQ) once and review competitive quotations directly from relevant suppliers.",
  },
  {
    icon: Truck,
    title: "Built for Trade Fulfillment",
    description:
      "From sample inquiries to full commercial bulk dispatches across the United States and worldwide, Xpoimpo connects buyers and suppliers on one structured platform.",
  },
];

const FALLBACK_FAQS = [
  {
    question: "What is Xpoimpo and who can use it?",
    answer:
      "Xpoimpo is a B2B wholesale and sourcing marketplace connecting retailers, corporate procurement teams, and bulk buyers with verified manufacturers, factories, and wholesale suppliers.",
  },
  {
    question: "How do MOQ and wholesale pricing work on Xpoimpo?",
    answer:
      "Each product lists the supplier's Minimum Order Quantity (MOQ) and wholesale unit rate. For larger order volumes, custom packaging, or negotiable pricing, you can send a direct inquiry from the product page.",
  },
  {
    question: "How do I post a Buying Request (RFQ)?",
    answer:
      "Sign in as a buyer, visit the Buying Requests / RFQ page, and submit your product specifications, required quantity, target price, and delivery location. Verified suppliers can then send you quotations directly.",
  },
  {
    question: "How can my factory or wholesale business become a supplier?",
    answer:
      "Click Become a Supplier in the navigation bar to register your vendor account, submit your business and shop details, and list your wholesale catalog once approved.",
  },
];

export default function AboutPage() {
  const { data: settings } = useGetSettingsQuery();
  const { data: products } = useGetAllProductsQuery();
  const { data: categories } = useGetAllCategoryQuery();
  const { data: shopsData } = useGetAllShopsQuery();
  const { data: faqsData } = useGetAllFaqQuery();

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const shopsList = Array.isArray(shopsData?.data)
    ? shopsData.data
    : Array.isArray(shopsData)
    ? shopsData
    : [];

  const totalProductsCount = Array.isArray(products) ? products.length : 0;
  const totalCategoriesCount = Array.isArray(categories) ? categories.length : 0;
  const totalShopsCount = shopsList.length;

  const faqs = useMemo(() => {
    if (Array.isArray(faqsData) && faqsData.length > 0) {
      return faqsData.map((f: any) => ({
        question: f.question || f.title || "Question",
        answer: f.answer || f.description || "",
      }));
    }
    return FALLBACK_FAQS;
  }, [faqsData]);

  const contactPhone = settings?.contactAndSocial?.phone || "+1 (302) 555-0192";
  const contactEmail = settings?.contactAndSocial?.email || "support@xpoimpo.com";
  const contactAddress =
    settings?.contactAndSocial?.address || "New York, NY, United States";

  return (
    <div className="w-full bg-[#f8f9fa] min-h-screen">
      {/* 1. Header & Overview */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pb-16">
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-6">
            <Link
              href="/"
              className="flex items-center gap-1 hover:text-[#eb1c24] transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-semibold text-gray-800">About Us</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
                About Xpoimpo
              </span>

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-gray-950 tracking-tight leading-[1.15]">
                Direct B2B Wholesale &amp; Factory Sourcing on One Platform.
              </h1>

              <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-2xl">
                Xpoimpo connects businesses, retailers, and bulk buyers directly
                with verified manufacturers, factories, and wholesale suppliers.
                Instead of fragmented phone calls and broker markups, buyers can
                compare wholesale catalogs, check MOQ terms, and request custom
                quotations in one place.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link href="/product-listing">
                  <Button className="h-11 px-6 bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold text-sm rounded-lg cursor-pointer">
                    <span>Browse Wholesale Catalog</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </Link>

                <Link href="/auth/register-vendor">
                  <Button
                    variant="outline"
                    className="h-11 px-6 bg-white hover:bg-gray-50 border-gray-300 text-gray-800 font-bold text-sm rounded-lg cursor-pointer"
                  >
                    Become a Supplier
                  </Button>
                </Link>
              </div>
            </div>

            {/* Live Marketplace Snapshot */}
            <div className="lg:col-span-5 bg-[#f8f9fa] border border-gray-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Marketplace Snapshot
                  </p>
                  <h2 className="text-base font-bold text-gray-900 mt-0.5">
                    Live Xpoimpo Directory
                  </h2>
                </div>
                <Building2 className="w-5 h-5 text-[#eb1c24]" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold">
                    <Store className="w-4 h-4 text-[#eb1c24]" />
                    <span>Suppliers</span>
                  </div>
                  <p className="text-2xl font-black text-gray-900 mt-1.5">
                    {totalShopsCount > 0 ? totalShopsCount : "Verified"}
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold">
                    <Package className="w-4 h-4 text-[#eb1c24]" />
                    <span>Products</span>
                  </div>
                  <p className="text-2xl font-black text-gray-900 mt-1.5">
                    {totalProductsCount > 0 ? `${totalProductsCount}+` : "Bulk"}
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold">
                    <Layers className="w-4 h-4 text-[#eb1c24]" />
                    <span>Categories</span>
                  </div>
                  <p className="text-2xl font-black text-gray-900 mt-1.5">
                    {totalCategoriesCount > 0 ? totalCategoriesCount : "Multi"}
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold">
                    <FileText className="w-4 h-4 text-[#eb1c24]" />
                    <span>Sourcing</span>
                  </div>
                  <p className="text-base font-bold text-gray-900 mt-2">
                    Direct RFQ
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How Xpoimpo Works for Buyers & Suppliers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="mb-8">
          <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
            How It Works
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight mt-1">
            Built for Both Sides of B2B Trade
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-gray-100 text-gray-800 text-xs font-bold uppercase tracking-wide">
              For Bulk Buyers &amp; Retailers
            </div>
            <h3 className="text-xl font-bold text-gray-900">
              Source Directly with Clear Terms
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Find manufacturers and wholesale distributors across garments,
              packaging, electronics, food processing, and everyday commercial
              goods.
            </p>
            <ul className="space-y-2.5 pt-1 text-sm text-gray-700">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#eb1c24] shrink-0 mt-0.5" />
                <span>View wholesale unit pricing and MOQ before reaching out.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#eb1c24] shrink-0 mt-0.5" />
                <span>Send product-specific inquiries straight to the supplier.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#eb1c24] shrink-0 mt-0.5" />
                <span>Post private RFQs to collect competitive quotes for bulk runs.</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-red-50 text-[#eb1c24] text-xs font-bold uppercase tracking-wide">
              For Suppliers &amp; Manufacturers
            </div>
            <h3 className="text-xl font-bold text-gray-900">
              Reach Verified Wholesale Buyers
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Showcase your factory capacity and product line to active buyers
              looking for dependable local and national supply partners.
            </p>
            <ul className="space-y-2.5 pt-1 text-sm text-gray-700">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#eb1c24] shrink-0 mt-0.5" />
                <span>Set up a dedicated supplier storefront with your brand &amp; tier.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#eb1c24] shrink-0 mt-0.5" />
                <span>List products with MOQ, supply capacity, and wholesale rates.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#eb1c24] shrink-0 mt-0.5" />
                <span>Browse live buyer RFQs and submit quotations from your dashboard.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Core B2B Pillars */}
      <section className="bg-white border-y border-gray-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
              Why Xpoimpo
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight mt-1">
              Practical Infrastructure for Wholesale Trade
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {B2B_PILLARS.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-[#f8f9fa] p-6 rounded-xl border border-gray-200 space-y-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 text-[#eb1c24] flex items-center justify-center">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FAQs */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="mb-8">
          <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
            Common Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight mt-1">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Key details about sourcing, RFQs, and supplier accounts on Xpoimpo.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq: any, index: number) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left font-bold text-sm sm:text-base text-gray-900 hover:text-[#eb1c24] transition-colors cursor-pointer"
                >
                  <span className="pr-4">{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-gray-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#eb1c24]" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Trade Support & Contact CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-[#11161f] text-white rounded-2xl p-7 sm:p-10 border border-gray-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">
                Xpoimpo Trade Desk
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Ready to Source or Sell in Bulk on Xpoimpo?
              </h3>
              <p className="text-xs sm:text-sm text-gray-300 max-w-xl leading-relaxed">
                Explore active wholesale listings, post a custom buying request,
                or contact our team for supplier onboarding and corporate
                sourcing assistance.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-gray-300">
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

            <div className="lg:col-span-5 flex flex-col sm:flex-row items-stretch sm:items-center lg:justify-end gap-3">
              <Link href="/rfq-feed">
                <Button className="w-full sm:w-auto h-11 px-6 bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold text-sm rounded-lg cursor-pointer">
                  Post Buying Request
                </Button>
              </Link>
              <Link href="/contact-us">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto h-11 px-6 bg-white/10 hover:bg-white/20 border-white/20 text-white font-bold text-sm rounded-lg cursor-pointer"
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
