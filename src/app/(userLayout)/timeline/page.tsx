"use client";

import React, { useState } from "react";
import { Send, CheckCircle, Package, MapPin, DollarSign, FileText, Sparkles } from "lucide-react";
import Link from "next/link";

export default function PostRequirementPage() {
  const [submitted, setSubmitted] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Garments");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("pcs");
  const [targetPrice, setTargetPrice] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-[85vh] bg-[#f8f9fa] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-6">
          <Link href="/" className="hover:text-[#eb1c24]">Home</Link>
          <span>/</span>
          <span className="text-gray-800 font-medium">Post Requirement</span>
        </div>

        {submitted ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center shadow-sm space-y-4">
            <div className="w-16 h-16 bg-red-50 text-[#eb1c24] rounded-full flex items-center justify-center mx-auto">
              <CheckCircle size={36} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              Your Buying Request Has Been Posted Successfully!
            </h2>
            <p className="text-sm text-gray-600 max-w-md mx-auto">
              Our verified manufacturers and wholesale suppliers will review your sourcing specifications and contact you with quotes promptly.
            </p>
            <div className="pt-4 flex justify-center gap-3">
              <button
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 bg-[#eb1c24] text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition"
              >
                Post Another Request
              </button>
              <Link
                href="/"
                className="px-5 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition"
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
            {/* Header with RongMaya Red Accent */}
            <div className="bg-gradient-to-r from-[#eb1c24] to-[#c71118] px-8 py-8 text-white">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold mb-3">
                <Sparkles size={13} />
                <span>B2B & Bulk Sourcing Service</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Submit Your Buying Request (RFQ)
              </h1>
              <p className="text-red-100 text-xs sm:text-sm mt-1 max-w-xl">
                Specify the product specifications, quantity, and budget below. Verified suppliers will contact you directly.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
              {/* Product Title */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Product Name / Title *
                </label>
                <div className="relative">
                  <Package className="absolute left-3.5 top-3 text-gray-400" size={17} />
                  <input
                    type="text"
                    required
                    placeholder="e.g. 100% Cotton Crewneck T-Shirts or Genuine Leather Wallets"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none transition"
                  />
                </div>
              </div>

              {/* Category, Quantity, Unit, Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none bg-white transition"
                  >
                    <option value="Garments">Garments & Apparel</option>
                    <option value="Textile">Textile & Fabrics</option>
                    <option value="Leather">Leather & Footwear</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Agriculture">Agriculture & Food</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Required Quantity *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      required
                      placeholder="Quantity"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-2/3 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none transition"
                    />
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="w-1/3 px-2 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none bg-white transition"
                    >
                      <option value="pcs">Pcs</option>
                      <option value="doz">Doz</option>
                      <option value="kg">Kg</option>
                      <option value="ton">Ton</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Target Budget (per unit / total)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 text-gray-400" size={16} />
                    <input
                      type="number"
                      placeholder="e.g. 500 (Optional)"
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none transition"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Location & Contact Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Delivery Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3 text-gray-400" size={17} />
                    <input
                      type="text"
                      placeholder="e.g. Dhaka, Chittagong, Sylhet"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Contact Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+880 1XXXXXXXXX"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none transition"
                  />
                </div>
              </div>

              {/* Detailed Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Detailed Specifications & Requirements *
                </label>
                <div className="relative">
                  <textarea
                    required
                    rows={4}
                    placeholder="Specify material composition, dimensions, color specifications, packaging standards, quality grade, or any custom requirements..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-4 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none transition"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3 bg-[#eb1c24] hover:bg-[#c71118] text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Send size={16} />
                  <span>Post Buying Request (RFQ)</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
