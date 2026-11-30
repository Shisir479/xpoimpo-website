"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  Clock,
  MapPin,
  ShieldCheck,
  Send,
  SlidersHorizontal,
  ChevronRight,
  Building,
  Calendar,
  AlertCircle,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";

export default function AlibabaStyleRFQPage() {
  const [activeTab, setActiveTab] = useState<"market" | "my_rfqs">("market");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Quote modal
  const [quotingRfq, setQuotingRfq] = useState<any>(null);
  const [quotePrice, setQuotePrice] = useState("");
  const [moq, setMoq] = useState("");
  const [leadTime, setLeadTime] = useState("");
  const [quoteNote, setQuoteNote] = useState("");

  const categories = [
    "All Categories",
    "Apparel & Accessories",
    "Textiles & Fabric",
    "Shoes & Accessories",
    "Home & Garden",
    "Packaging & Printing",
    "Consumer Electronics",
    "Agriculture & Food",
    "Beauty & Personal Care",
  ];

  const [rfqList, setRfqList] = useState([
    {
      id: "RFQ-202611-098",
      title: "Custom 100% Cotton Men's T-Shirts 180GSM with Custom Screen Print",
      category: "Apparel & Accessories",
      buyerCountry: "Dhaka, Bangladesh",
      buyerCompany: "Apex Global Sourcing Ltd.",
      buyerType: "Verified Bulk Importer",
      quantity: 5000,
      unit: "Pieces",
      targetPrice: "USD $1.80 / Piece",
      postedTime: "12 mins ago",
      quotesLeft: 4,
      maxQuotes: 10,
      urgent: true,
      description:
        "Looking for direct certified apparel factory in Bangladesh. Need 100% combed cotton plain crew neck t-shirts. 180 GSM bio-washed. Custom polybag and barcode labeling required. Need FOB Chittagong Port quotation with sample lead time.",
      tags: ["OEM/ODM", "Custom Logo", "Bio-washed", "FOB Chittagong"],
    },
    {
      id: "RFQ-202611-097",
      title: "Finished Cow Crust Leather Natural Milled 1.2 - 1.4 mm Thickness",
      category: "Shoes & Accessories",
      buyerCountry: "Chittagong, Bangladesh",
      buyerCompany: "Modern Footwear Manufacturing",
      buyerType: "Factory Direct Buyer",
      quantity: 2000,
      unit: "Square Feet",
      targetPrice: "Negotiable",
      postedTime: "45 mins ago",
      quotesLeft: 2,
      maxQuotes: 5,
      urgent: false,
      description:
        "Require finished cow crust leather suitable for premium dress shoes and belts. Natural drum dyed, water resistant finish preferred. Initial test order 2,000 sq ft, repeat order 10,000 sq ft monthly.",
      tags: ["Genuine Leather", "Cow Crust", "Drum Dyed"],
    },
    {
      id: "RFQ-202611-096",
      title: "Aromatic Kalijira & Chinigura Rice Standard Export Packing 50KG Bags",
      category: "Agriculture & Food",
      buyerCountry: "Sylhet, Bangladesh",
      buyerCompany: "Al-Barakah Commodity Trading",
      buyerType: "Distributor & Wholesaler",
      quantity: 15,
      unit: "Metric Tons",
      targetPrice: "BDT 118 / KG",
      postedTime: "2 hours ago",
      quotesLeft: 7,
      maxQuotes: 10,
      urgent: true,
      description:
        "Looking for direct millers of Chinigura aromatic rice. Max moisture 12%, well polished and sorted with Sortex machines. Packed in new 50kg PP/Jute bags.",
      tags: ["Sortex Clean", "Bulk Supply", "Direct Mill"],
    },
  ]);

  const handleSendQuote = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Quotation successfully sent to buyer for ${quotingRfq?.id}`);
    setQuotingRfq(null);
    setQuotePrice("");
    setMoq("");
    setLeadTime("");
    setQuoteNote("");
  };

  return (
    <div className="min-h-screen bg-[#f2f3f7] text-[#222]">
      {/* Top Alibaba-style Banner */}
      <div className="bg-[#222] text-white border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-orange-400 font-bold uppercase tracking-wider mb-1">
                <span>Alibaba Sourcing Marketplace</span>
                <span>•</span>
                <span>Request for Quotation (RFQ)</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Global RFQ Marketplace — Request for Quotation
              </h1>
              <p className="text-gray-300 text-xs sm:text-sm mt-1 max-w-2xl">
                One request, multiple quotes. Connect directly with verified suppliers & bulk buyers. Post your buying requirement or submit official factory quotations.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSubmitModal(true)}
                className="px-5 py-2.5 bg-[#ff6a00] hover:bg-[#e55f00] text-white font-bold text-xs sm:text-sm rounded shadow transition flex items-center gap-1.5 cursor-pointer"
              >
                <span>+ Submit Buying Request</span>
              </button>
            </div>
          </div>

          {/* Quick Filter Search in Banner */}
          <div className="mt-6 flex flex-col sm:flex-row items-stretch gap-2 bg-white p-1.5 rounded-md shadow-lg max-w-3xl">
            <div className="flex-1 flex items-center px-3 gap-2">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search RFQs by product name, specification or buyer country..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-full text-xs sm:text-sm text-gray-900 outline-none py-2"
              />
            </div>
            <button className="px-6 py-2.5 bg-[#ff6a00] text-white font-bold text-xs sm:text-sm rounded hover:bg-[#e55f00] transition">
              Search RFQ
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Column: Categories Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded border border-gray-200 shadow-xs p-4">
              <h3 className="font-bold text-sm text-gray-900 border-b pb-2 flex items-center justify-between">
                <span>Categories</span>
                <SlidersHorizontal size={14} className="text-gray-400" />
              </h3>
              <ul className="divide-y divide-gray-50 text-xs text-gray-600 mt-2 space-y-1">
                {categories.map((cat, i) => (
                  <li
                    key={i}
                    onClick={() => setSelectedCategory(cat === "All Categories" ? "All" : cat)}
                    className={`py-2 px-1 flex items-center justify-between cursor-pointer rounded hover:text-[#ff6a00] hover:bg-orange-50/50 transition ${
                      (selectedCategory === "All" && cat === "All Categories") ||
                      selectedCategory === cat
                        ? "text-[#ff6a00] font-bold bg-orange-50/50"
                        : ""
                    }`}
                  >
                    <span>{cat}</span>
                    <ChevronRight size={12} className="text-gray-300" />
                  </li>
                ))}
              </ul>
            </div>

            {/* Buyer Protection Box */}
            <div className="bg-white rounded border border-gray-200 p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 text-green-700 font-bold">
                <ShieldCheck size={18} />
                <span>Trade Assurance</span>
              </div>
              <p className="text-gray-500 text-[11px] leading-relaxed">
                RongMaya Trade Assurance protects your orders from payment to delivery. Get full refund if product quality or ship date differs from what was agreed.
              </p>
            </div>
          </div>

          {/* Right Column: RFQ Listing Feed (Alibaba Layout) */}
          <div className="lg:col-span-3 space-y-4">
            {/* Top Bar Sort & Count */}
            <div className="bg-white px-4 py-3 rounded border border-gray-200 flex items-center justify-between text-xs">
              <div className="font-semibold text-gray-700">
                Found <span className="text-[#ff6a00] font-bold">{rfqList.length}</span> Sourcing Requests
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Sort by:</span>
                <select className="border border-gray-200 rounded px-2 py-1 text-xs outline-none bg-white">
                  <option>Latest Inquiries</option>
                  <option>Highest Quantity</option>
                  <option>Expiring Soon</option>
                </select>
              </div>
            </div>

            {/* RFQ Items List */}
            <div className="space-y-3">
              {rfqList.map((rfq) => (
                <div
                  key={rfq.id}
                  className="bg-white rounded border border-gray-200 hover:border-[#ff6a00] transition shadow-xs p-5 space-y-3"
                >
                  {/* Top line: RFQ ID, Urgent Tag & Date */}
                  <div className="flex items-center justify-between text-xs border-b border-gray-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-gray-500 font-bold">{rfq.id}</span>
                      {rfq.urgent && (
                        <span className="px-2 py-0.5 bg-red-100 text-red-700 font-bold text-[10px] rounded uppercase">
                          Urgent Requirement
                        </span>
                      )}
                      <span className="text-gray-400">• Posted {rfq.postedTime}</span>
                    </div>

                    <div className="text-[11px] text-gray-500">
                      Quotes Received:{" "}
                      <strong className="text-orange-600">
                        {rfq.maxQuotes - rfq.quotesLeft} / {rfq.maxQuotes}
                      </strong>
                    </div>
                  </div>

                  {/* Title & Core Details */}
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-[#111] hover:text-[#ff6a00] cursor-pointer transition">
                      {rfq.title}
                    </h2>
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                      {rfq.description}
                    </p>
                  </div>

                  {/* Specification Table Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-2 px-3 bg-[#fafafa] rounded border border-gray-100 text-xs">
                    <div>
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">
                        Quantity Required
                      </span>
                      <span className="font-extrabold text-gray-900 text-sm">
                        {rfq.quantity.toLocaleString()} {rfq.unit}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">
                        Target Price
                      </span>
                      <span className="font-extrabold text-[#ff6a00] text-sm">
                        {rfq.targetPrice}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">
                        Destination
                      </span>
                      <span className="font-bold text-gray-800 flex items-center gap-1 mt-0.5">
                        <MapPin size={12} className="text-gray-400" />
                        {rfq.buyerCountry}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px] uppercase font-bold">
                        Buyer Status
                      </span>
                      <span className="font-bold text-green-700 flex items-center gap-1 mt-0.5">
                        <ShieldCheck size={12} />
                        {rfq.buyerType}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Footer: Tags & Quote CTA */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {rfq.tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-medium rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => setQuotingRfq(rfq)}
                        className="w-full sm:w-auto px-5 py-2 bg-[#ff6a00] hover:bg-[#e55f00] text-white font-bold text-xs rounded transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Send size={13} />
                        <span>Quote Now</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quote Submission Modal (Alibaba Supplier Quotation) */}
      {quotingRfq && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-md max-w-xl w-full p-6 space-y-4 shadow-2xl border border-gray-300 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-orange-600">
                  Supplier Quotation Slip
                </span>
                <h3 className="text-base font-bold text-gray-900">{quotingRfq.id}</h3>
              </div>
              <button
                onClick={() => setQuotingRfq(null)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-gray-50 rounded border text-xs">
              <strong className="block text-gray-800">{quotingRfq.title}</strong>
              <div className="text-gray-500 mt-1">
                Required: {quotingRfq.quantity.toLocaleString()} {quotingRfq.unit} • Target:{" "}
                {quotingRfq.targetPrice}
              </div>
            </div>

            <form onSubmit={handleSendQuote} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Offered FOB/Unit Price *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. $1.75 / Piece"
                    value={quotePrice}
                    onChange={(e) => setQuotePrice(e.target.value)}
                    className="w-full p-2 border rounded outline-none focus:border-[#ff6a00]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Minimum Order Quantity (MOQ) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1000 Pieces"
                    value={moq}
                    onChange={(e) => setMoq(e.target.value)}
                    className="w-full p-2 border rounded outline-none focus:border-[#ff6a00]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Production / Shipping Lead Time *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 15-20 Days after sample confirmation"
                  value={leadTime}
                  onChange={(e) => setLeadTime(e.target.value)}
                  className="w-full p-2 border rounded outline-none focus:border-[#ff6a00]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Message / Factory Specifications to Buyer *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe your manufacturing capacity, certifications, payment terms..."
                  value={quoteNote}
                  onChange={(e) => setQuoteNote(e.target.value)}
                  className="w-full p-2 border rounded outline-none focus:border-[#ff6a00]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setQuotingRfq(null)}
                  className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#ff6a00] hover:bg-[#e55f00] text-white font-bold rounded shadow"
                >
                  Submit Official Quotation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submit Buying Request Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded max-w-lg w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900">Post Sourcing Request (RFQ)</h3>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                toast.success("Buying requirement published to RFQ marketplace!");
                setShowSubmitModal(false);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block font-bold text-gray-700 mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 5,000 pcs 100% Cotton Plain T-Shirts"
                  className="w-full p-2 border rounded outline-none focus:border-[#ff6a00]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Category *</label>
                  <select className="w-full p-2 border rounded outline-none bg-white">
                    {categories.map((c, i) => (
                      <option key={i} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Quantity *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 5000 Pieces"
                    className="w-full p-2 border rounded outline-none focus:border-[#ff6a00]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Details & Spec *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Material, size, standard, packaging..."
                  className="w-full p-2 border rounded outline-none focus:border-[#ff6a00]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#ff6a00] hover:bg-[#e55f00] text-white font-bold rounded"
                >
                  Post RFQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
