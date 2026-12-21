/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Store, ArrowRight, ShieldCheck, DollarSign, CreditCard, Upload, Image as ImageIcon, X, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

const CATEGORIES = [
  "Garments & Apparel",
  "Textile & Fabrics",
  "Leather & Footwear",
  "Electronics & Hardware",
  "Agriculture & Food Processing",
  "Plastics & Packaging",
  "Home & Handicrafts",
  "Beauty & Personal Care",
  "Other Wholesale",
];

export interface DynamicTier {
  _id: string;
  name: string;
  slug: string;
  durationMonths?: number;
  description: string;
  price: number;
  currency: string;
  maxProducts: number;
  maxImagesPerProduct: number;
  features: string[];
  hasFeaturedShop: boolean;
  hasFeaturedProducts: boolean;
  hasBusinessAnalytics: boolean;
  hasPriorityListing: boolean;
  badgeIcon: string;
  displayOrder: number;
  isActive: boolean;
}

export default function VendorRegisterPage() {
  const router = useRouter();
  const [tiers, setTiers] = useState<DynamicTier[]>([]);
  const [selectedTierSlug, setSelectedTierSlug] = useState<string>("gold");
  const [loading, setLoading] = useState(false);
  const [tiersLoading, setTiersLoading] = useState(true);

  // Form states
  const [shopName, setShopName] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>("");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [contactNo, setContactNo] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [district, setDistrict] = useState("New York");
  const [streetAddress, setStreetAddress] = useState("");



  // Fetch active dynamic tiers from backend
  useEffect(() => {
    async function fetchTiers() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1"}/vendor-tiers?active=true`
        );
        const data = await res.json();
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          setTiers(data.data);
          // Set initial selected tier
          const popular = data.data.find((t: DynamicTier) => t.slug === "gold") || data.data[0];
          setSelectedTierSlug(popular.slug);
        } else {
          // Fallback initial tiers
          setTiers([
            {
              _id: "t1",
              name: "Standard Merchant",
              slug: "standard",
              description: "Annual free storefront for budding manufacturers and artisans",
              price: 0,
              currency: "USD",
              maxProducts: 10,
              maxImagesPerProduct: 4,
              features: ["Upload up to 10 products", "4 photos per product", "Standard storefront profile"],
              hasFeaturedShop: false,
              hasFeaturedProducts: false,
              hasBusinessAnalytics: false,
              hasPriorityListing: false,
              badgeIcon: "🥉",
              displayOrder: 1,
              isActive: true,
            },
            {
              _id: "t2",
              name: "Verified Gold Supplier",
              slug: "gold",
              description: "One-time registration for established factories and wholesale traders",
              price: 2500,
              currency: "USD",
              maxProducts: 50,
              maxImagesPerProduct: 8,
              features: ["Upload up to 50 products", "8 photos per product", "Verified Gold badge", "Access to RFQ Inquiries"],
              hasFeaturedShop: true,
              hasFeaturedProducts: true,
              hasBusinessAnalytics: true,
              hasPriorityListing: false,
              badgeIcon: "🥇",
              displayOrder: 2,
              isActive: true,
            },
            {
              _id: "t3",
              name: "Platinum Industrialist",
              slug: "platinum",
              description: "Annual VIP tier for high-capacity manufacturers and export houses",
              price: 6000,
              currency: "USD",
              maxProducts: 200,
              maxImagesPerProduct: 12,
              features: ["Upload up to 200 products", "Priority search ranking", "VIP Platinum badge", "Unlimited inquiries"],
              hasFeaturedShop: true,
              hasFeaturedProducts: true,
              hasBusinessAnalytics: true,
              hasPriorityListing: true,
              badgeIcon: "👑",
              displayOrder: 3,
              isActive: true,
            },
          ]);
        }
      } catch (err) {
        console.error("Failed to load tiers:", err);
      } finally {
        setTiersLoading(false);
      }
    }
    fetchTiers();
  }, []);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Logo file size must be under 5MB");
        return;
      }
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview("");
  };

  const selectedTier = tiers.find((t) => t.slug === selectedTierSlug) || tiers[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);

    try {
      const formData = new FormData();
      if (logoFile) {
        formData.append("logo", logoFile);
      }
      if (coverFile) {
        formData.append("coverImage", coverFile);
      }

      formData.append("name", ownerName);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("contactNo", contactNo);
      formData.append("role", "vendor");
      formData.append("shopName", shopName);
      formData.append("category", category);
      formData.append("tier", selectedTierSlug);

      formData.append(
        "address",
        JSON.stringify({
          district,
          streetAddress,
        })
      );

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1"}/auth/register-vendor`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();

      if (data.success) {
        toast.success(data.message || "Vendor registration & yearly shop created successfully!");
        router.push("/auth/login");
      } else {
        toast.error(data.message || "Registration failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to register vendor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#eb1c24] text-xs font-bold uppercase tracking-wider">
            <Store size={14} /> Vendor Registration
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Yearly Merchant & Factory Storefront Setup
          </h1>
          <p className="text-sm text-gray-600 max-w-xl mx-auto">
            Pay annually and receive 1-year shop activation with all privileges of your selected tier.
          </p>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-8">
          {/* Step 1: Select Plan */}
          <div>
            <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#eb1c24] text-white flex items-center justify-center text-xs">1</span>
              Select Membership Tier (Yearly Access)
            </h2>

            {tiersLoading ? (
              <div className="py-8 text-center text-xs text-gray-400">Loading available tiers...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {tiers.map((plan) => {
                  const isSelected = selectedTierSlug === plan.slug;
                  return (
                    <div
                      key={plan.slug}
                      onClick={() => setSelectedTierSlug(plan.slug)}
                      className={`relative rounded-xl p-5 border-2 cursor-pointer transition-all flex flex-col justify-between ${
                        isSelected
                          ? "border-[#eb1c24] shadow-md bg-red-50/15"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-lg">{plan.badgeIcon || "⭐"}</span>
                            <h3 className="font-bold text-gray-900 text-sm">{plan.name}</h3>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                              isSelected ? "border-[#eb1c24] bg-[#eb1c24] text-white" : "border-gray-300"
                            }`}
                          >
                            {isSelected && <Check size={12} strokeWidth={3} />}
                          </div>
                        </div>

                        <div className="mb-3">
                          <span className="text-2xl font-black text-gray-900">
                            {plan.price === 0 ? "FREE" : `${plan.currency === "BDT" ? "$" : plan.currency || "$"}${plan.price.toLocaleString()}`}
                          </span>
                          <span className="text-[11px] text-gray-500 block font-semibold">
                            {plan.durationMonths === 12
                              ? "Annual payment • 1 Year"
                              : `Membership • ${plan.durationMonths || 12} Months`}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                          {plan.description}
                        </p>

                        <div className="text-xs font-semibold text-gray-800 pb-2 mb-2 border-b border-gray-100">
                          📦 Up to {plan.maxProducts} Products Listing
                        </div>

                        <ul className="space-y-1.5 text-xs text-gray-600">
                          {(plan.features || []).map((feat, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <Check size={13} className="text-emerald-500 shrink-0 mt-0.5" />
                              <span className="line-clamp-2">{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Payment Details (if tier price > 0) */}

          {/* Step 2: Shop Details */}
          <div className="space-y-5 pt-4 border-t">
            <div>
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#eb1c24] text-white flex items-center justify-center text-xs">2</span>
                Wholesale Store / Business Information
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Provide your store brand details and upload your official wholesale logo
              </p>
            </div>

            {/* Logo Upload Section */}
            <div className="bg-gray-50/70 border border-gray-200/90 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
              <div className="relative w-20 h-20 rounded-2xl bg-white border border-gray-200 shadow-xs flex items-center justify-center overflow-hidden shrink-0">
                {logoPreview ? (
                  <>
                    <img
                      src={logoPreview}
                      alt="Store Logo Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={removeLogo}
                      className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-black text-white rounded-full transition"
                      title="Remove Logo"
                    >
                      <X size={12} />
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-gray-400">
                    <Store size={26} className="text-gray-300" />
                    <span className="text-[9px] uppercase font-bold text-gray-400 mt-1">Logo</span>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-1.5 text-center sm:text-left">
                <label className="block text-xs font-bold text-gray-800">
                  Store / Factory Brand Logo
                </label>
                <p className="text-[11px] text-gray-500">
                  Recommended size: 400x400px (PNG, JPG, WEBP, max 5MB). Will be shown on your storefront and verified supplier badge.
                </p>

                <div className="pt-1">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold cursor-pointer transition shadow-2xs">
                    <Upload size={13} className="text-[#eb1c24]" />
                    <span>{logoFile ? "Change Logo" : "Upload Store Logo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Cover / Banner Upload Section */}
            <div className="bg-gray-50/70 border border-gray-200/90 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
              <div className="relative w-36 h-20 rounded-xl bg-white border border-gray-200 shadow-xs flex items-center justify-center overflow-hidden shrink-0">
                {coverPreview ? (
                  <>
                    <img
                      src={coverPreview}
                      alt="Store Cover Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setCoverFile(null);
                        setCoverPreview("");
                      }}
                      className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-black text-white rounded-full transition"
                      title="Remove Cover"
                    >
                      <X size={12} />
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-gray-400">
                    <ImageIcon size={22} className="text-gray-300" />
                    <span className="text-[9px] uppercase font-bold text-gray-400 mt-1">Cover</span>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-1.5 text-center sm:text-left">
                <label className="block text-xs font-bold text-gray-800">
                  Storefront Cover / Factory Banner
                </label>
                <p className="text-[11px] text-gray-500">
                  Recommended size: 1200x400px (PNG, JPG, WEBP). Displayed on your storefront card and shop page.
                </p>
                <div className="pt-1">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold cursor-pointer transition shadow-2xs">
                    <Upload size={13} className="text-[#eb1c24]" />
                    <span>{coverFile ? "Change Cover" : "Upload Cover Image"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setCoverFile(file);
                          setCoverPreview(URL.createObjectURL(file));
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Shop / Company Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Wholesale Supply LLC"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Primary Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  State / City *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. New York, NY"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Business Address / Suite
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1240 Market Street, Suite 400"
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-[#eb1c24] focus:ring-1 focus:ring-[#eb1c24] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Step 3: Account Owner Credentials */}
          <div className="space-y-4 pt-4 border-t">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#eb1c24] text-white flex items-center justify-center text-xs">3</span>
              Owner & Account Login Credentials
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 mb-1">
                  Owner / Representative Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your full name"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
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
                  placeholder="vendor@company.com"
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

          {/* Submit */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t">
            <p className="text-xs text-gray-500">
              Yearly activation • Annual renewal • Instant storefront setup
            </p>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3 bg-[#eb1c24] hover:bg-[#c71118] text-white rounded-xl text-sm font-bold shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? "Activating Shop..." : "Complete Yearly Registration"}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </form>

        <div className="text-center text-xs text-gray-500">
          Already have a merchant account?{" "}
          <Link href="/auth/login" className="text-[#eb1c24] font-bold hover:underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
}
