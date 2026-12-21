/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, ArrowRight, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import CountryFlagSelect from "@/components/shared/CountryFlagSelect";
import { CountryOption } from "@/data/countries";

const SOURCING_CATEGORIES = [
  "Garments & Apparel",
  "Textile & Fabrics",
  "Leather & Footwear",
  "Electronics & Hardware",
  "Agriculture & Food Processing",
  "Packaging & Printing",
  "Consumer Goods & Retail",
  "Raw Materials",
  "Other",
];

const BUSINESS_TYPES = [
  "Wholesaler / Distributor",
  "Retail Store Owner",
  "Importer / Exporter",
  "Corporate Buyer / Institution",
  "Manufacturer",
  "E-commerce Business Owner",
];

export default function BuyerRegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Form states
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [designation, setDesignation] = useState("");
  const [buyerCategory, setBuyerCategory] = useState(SOURCING_CATEGORIES[0]);
  const [businessType, setBusinessType] = useState(BUSINESS_TYPES[0]);
  const [email, setEmail] = useState("");
  const [contactNo, setContactNo] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [city, setCity] = useState("New York");
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCountry) {
      toast.error("Please select your country and flag!");
      return;
    }
    setLoading(true);

    try {
      const payload = {
        name: fullName,
        email,
        password,
        contactNo,
        role: "buyer",
        companyName,
        designation,
        buyerCategory,
        businessType,
        country: selectedCountry.name,
        countryCode: selectedCountry.code,
        countryFlag: selectedCountry.flag,
        address: { city, country: selectedCountry.name },
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1"}/auth/register-buyer`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (data.success) {
        toast.success("B2B Buyer Registration successful!");
        router.push("/auth/login");
      } else {
        toast.error(data.message || "Registration failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to register buyer");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider">
            <Building2 size={14} /> B2B Buyer Sourcing
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Create B2B Buyer Account
          </h1>
          <p className="text-sm text-gray-600">
            Connect directly with verified manufacturers and wholesale suppliers to source at wholesale prices.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-6"
        >
          {/* Company Details */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-700">
              Company & Sourcing Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Company / Organization Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Global Trade or Metro Superstore"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Designation / Role in Company *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Procurement Manager, Proprietor, CEO"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Business Type *
                </label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none bg-white"
                >
                  {BUSINESS_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Primary Sourcing Category *
                </label>
                <select
                  value={buyerCategory}
                  onChange={(e) => setBuyerCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none bg-white"
                >
                  {SOURCING_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <CountryFlagSelect
                  label="Country & Flag"
                  placeholder="Select buyer country"
                  value={selectedCountry?.name || ""}
                  onChange={(c) => setSelectedCountry(c)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  City / Location *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. New York, Chicago, Los Angeles"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Contact Person Details */}
          <div className="space-y-4 pt-4 border-t">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-700">
              Representative & Login Credentials
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+1 (555) 234-5678"
                  value={contactNo}
                  onChange={(e) => setContactNo(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="buyer@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t">
            <p className="text-xs text-gray-500">
              Upon completing registration, you can directly post RFQs and connect with wholesale sellers.
            </p>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3 bg-[#eb1c24] hover:bg-[#c71118] text-white rounded-xl text-sm font-bold shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? "Creating Account..." : "Create Buyer Account"}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </form>

        <div className="text-center text-xs text-gray-500">
          Want to become a wholesale seller?{" "}
          <Link href="/auth/register-vendor" className="text-[#eb1c24] font-bold hover:underline">
            Register as Supplier
          </Link>
        </div>
      </div>
    </div>
  );
}