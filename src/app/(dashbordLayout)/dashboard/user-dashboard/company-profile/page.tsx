"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useGetSingleUserQuery } from "@/redux/featured/user/userApi";
import { Building2, Save, User, Phone, Mail, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

export default function BuyerCompanyProfilePage() {
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const reduxToken = useAppSelector((state: any) => state.auth?.token);
  const token =
    reduxToken ||
    (session as any)?.accessToken ||
    (session as any)?.user?.accessToken;

  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id;

  const { data: userData, isLoading, refetch } = useGetSingleUserQuery(
    userId as string,
    { skip: !userId }
  );

  const activeUser: any = (userData as any)?.data || userData || currentUser || session?.user;

  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [designation, setDesignation] = useState("");
  const [buyerCategory, setBuyerCategory] = useState("");
  const [contactNo, setContactNo] = useState("");

  useEffect(() => {
    if (activeUser) {
      setName(activeUser.name || "");
      setCompanyName(activeUser.companyName || "");
      setDesignation(activeUser.designation || "");
      setBuyerCategory(activeUser.buyerCategory || "");
      setContactNo(activeUser.contactNo || "");
    }
  }, [activeUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1"}/user/update-user/${userId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            name,
            companyName,
            designation,
            buyerCategory,
            contactNo,
          }),
        }
      );
      const json = await res.json();
      if (json.success) {
        toast.success("Company profile updated successfully!");
        refetch();
      } else {
        toast.error(json.message || "Failed to update profile");
      }
    } catch (err: any) {
      toast.error(err.message || "Error updating profile");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-xs text-gray-400">
        Loading company profile...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-xs">
        <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
          Buyer Account
        </span>
        <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
          Company Profile & Settings
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Update your corporate buyer details, representative info, and contact number
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-xs space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <User size={12} /> Representative Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <Mail size={12} /> Email Address
            </label>
            <input
              type="email"
              disabled
              value={activeUser?.email || ""}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 text-gray-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <Building2 size={12} /> Company / Business Name
            </label>
            <input
              type="text"
              placeholder="e.g. Apex Sourcing Ltd."
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <Briefcase size={12} /> Designation
            </label>
            <input
              type="text"
              placeholder="e.g. Procurement Manager"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <Phone size={12} /> Mobile Number *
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
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Primary Sourcing Category
            </label>
            <input
              type="text"
              placeholder="e.g. Garments & Apparel"
              value={buyerCategory}
              onChange={(e) => setBuyerCategory(e.target.value)}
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
            <span>{saving ? "Saving..." : "Save Company Profile"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
