"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";
import { Button } from "@/components/ui/button";
import { Store, Upload, Save, MapPin, Phone, Globe } from "lucide-react";
import toast from "react-hot-toast";

export default function VendorShopProfilePage() {
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const token = useAppSelector((state: any) => state.auth?.token);

  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id;

  const { data: shopsData, isLoading, refetch } = useGetAllShopsQuery(undefined);
  const shops = Array.isArray(shopsData?.data)
    ? shopsData.data
    : Array.isArray(shopsData)
    ? shopsData
    : [];
  const myShop = shops.find(
    (s: any) => s.vendorId?._id === userId || s.vendorId === userId
  );

  const [saving, setSaving] = useState(false);
  const [shopName, setShopName] = useState("");
  const [description, setDescription] = useState("");
  const [contactNo, setContactNo] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [city, setCity] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [logoPreview, setLogoPreview] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);

  useEffect(() => {
    if (myShop) {
      setShopName(myShop.basicInfo?.name || "");
      setDescription(myShop.basicInfo?.description || "");
      setContactNo(myShop.shopSetting?.contactNo || "");
      setWebsiteUrl(myShop.shopSetting?.websiteUrl || "");
      setCity(myShop.shopAddress?.city || "");
      setStreetAddress(myShop.shopAddress?.streetAddress || "");
      setLogoPreview(myShop.logo || "");
    }
  }, [myShop]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myShop?._id || !userId) {
      toast.error("Shop information not found.");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      if (logoFile) {
        formData.append("shopLogofile", logoFile);
      }

      const payload = {
        basicInfo: {
          name: shopName,
          slug: myShop.basicInfo?.slug || shopName.toLowerCase().replace(/\s+/g, "-"),
          description,
        },
        shopAddress: {
          country: myShop.shopAddress?.country || "Bangladesh",
          city,
          state: city,
          zip: myShop.shopAddress?.zip || "1000",
          streetAddress,
        },
        shopSetting: {
          contactNo,
          websiteUrl,
        },
      };

      formData.append("data", JSON.stringify(payload));

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1"}/shop/update-shop/${myShop._id}/${userId}`,
        {
          method: "PATCH",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: formData,
        }
      );

      const data = await res.json();
      if (data.success) {
        toast.success("Shop profile updated successfully!");
        refetch();
      } else {
        toast.error(data.message || "Failed to update shop");
      }
    } catch (err: any) {
      toast.error(err.message || "Error updating shop");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-sm text-gray-500">
        Loading shop profile...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-xs">
        <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
          Storefront Management
        </span>
        <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
          Shop Profile & Settings
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Update your wholesale store logo, business description, contact details, and address
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-xs space-y-6">
        {/* Logo Section */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-gray-100">
          <div className="w-24 h-24 rounded-2xl border border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center shrink-0">
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="Shop Logo"
                className="w-full h-full object-cover"
              />
            ) : (
              <Store size={32} className="text-gray-300" />
            )}
          </div>

          <div className="space-y-2 text-center sm:text-left">
            <h3 className="text-sm font-bold text-gray-900">Store / Factory Logo</h3>
            <p className="text-xs text-gray-500">
              Recommended size: 400x400px (PNG, JPG, WEBP)
            </p>
            <label className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer transition">
              <Upload size={14} className="text-[#eb1c24]" />
              <span>Change Shop Logo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Business Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Shop / Company Name *
            </label>
            <input
              type="text"
              required
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Business Description *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <Phone size={12} /> Contact Number *
            </label>
            <input
              type="text"
              required
              value={contactNo}
              onChange={(e) => setContactNo(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <Globe size={12} /> Website URL (Optional)
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <MapPin size={12} /> District / City *
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Street / Market Address *
            </label>
            <input
              type="text"
              required
              value={streetAddress}
              onChange={(e) => setStreetAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <Button
            type="submit"
            disabled={saving}
            className="bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold text-xs px-6 py-2.5 rounded-xl gap-1.5"
          >
            <Save size={15} />
            <span>{saving ? "Saving Changes..." : "Save Shop Profile"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
