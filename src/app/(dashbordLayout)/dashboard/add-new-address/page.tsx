"use client";

import type React from "react";
import type { LucideIcon } from "lucide-react";
import { Home, Building2, MapPin, ArrowLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Link from "next/link";
import { useGetSingleUserQuery, useUpdateUserMutation } from "@/redux/featured/user/userApi";
import toast from "react-hot-toast";

export type AddressType = "Home" | "Office" | "Other";

type AddressItem = {
  key: AddressType;
  label: AddressType;
  icon: LucideIcon;
};

export default function AddAddressForm() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const userId = session?.user?.id;
  const { data: user } = useGetSingleUserQuery(userId!, { skip: !userId });
  const [updateUser] = useUpdateUserMutation();

  const [formData, setFormData] = useState({
    title: "",
    street: "",
    city: "",
    state: "",
    "zip-code": "",
    country: "",
    type: "shipping" as "billing" | "shipping",
    isDefault: false,
    addressType: "Home" as AddressType,
  });

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
 
    
    if (!userId) {
      toast.error("Please login to add address");
      return;
    }

    const email = user?.email || session?.user?.email;
    
    if (!email) {
      toast.error("User email not found");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const newAddress = {
        type: formData.type,
        title: formData.title || formData.addressType,
        country: formData.country,
        city: formData.city,
        state: formData.state,
        "zip-code": formData["zip-code"],
        street: formData.street,
        isDefault: formData.isDefault
      };


      const existingAddresses = Array.isArray(user?.address) ? user.address : [];
      const updatedAddresses = formData.isDefault 
        ? [newAddress, ...existingAddresses.map((addr) => ({ ...addr, isDefault: false }))]
        : [...existingAddresses, newAddress];
      
      await updateUser({
        id: userId,
        userData: { email, address: updatedAddresses }
      }).unwrap();
      
      toast.success("Address added successfully");
      router.push("/dashboard/addressesPage");
    } catch (error) {
      console.error("Full error object:", error);
      toast.error("Failed to add address");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push("/dashboard/addressesPage");
  };

  const items: AddressItem[] = [
    { key: "Home", label: "Home", icon: Home },
    { key: "Office", label: "Office", icon: Building2 },
    { key: "Other", label: "Other", icon: MapPin },
  ];

  return (
    <Card className="w-full  rounded-sm">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Link href={`/dashboard/addressesPage`}>
            <Button variant="ghost" size="sm" className="p-0 h-auto">
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </Button>
          </Link>

          <h1 className="text-lg font-medium text-gray-900">Add New Address</h1>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 h-full">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 h-full flex flex-col"
        >
          <div className="flex-1 space-y-4">
            {/* Address Type pills (mobile view) */}
            <div className="w-full md:hidden">
              <label className="block text-slate-700 text-sm font-medium mb-3">
                Address Type
              </label>

              <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                {items.map(({ key, label, icon: Icon }) => {
                  const isActive = formData.addressType === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleInputChange("addressType", key)}
                      className={[
                        "group inline-flex items-center gap-1 rounded-full",
                        "px-4 py-2.5 sm:px-4 sm:py-2 text-sm font-medium transition-all",
                        "shrink-0 whitespace-nowrap",
                        "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF7A00]",
                        isActive
                          ? "bg-[#FF7A00] text-white shadow-sm"
                          : "text-slate-700 bg-white border border-slate-200 hover:border-slate-300",
                      ].join(" ")}
                      aria-pressed={isActive}
                    >
                      <Icon
                        className={[
                          "h-4 w-4",
                          isActive
                            ? "text-white"
                            : "text-slate-500 group-hover:text-slate-700",
                        ].join(" ")}
                      />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Address Type */}
            <div className="space-y-2">
              <Label>Address Type</Label>
              <Select onValueChange={(value) => handleInputChange("type", value)} defaultValue="shipping">
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="shipping">Shipping Address</SelectItem>
                  <SelectItem value="billing">Billing Address</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Address Name */}
            <div className="space-y-2">
              <Label htmlFor="title">Address Name</Label>
              <Input
                id="title"
                placeholder="Home, Office, Warehouse"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                className="h-11"
              />
            </div>

            {/* Street Address */}
            <div className="space-y-2">
              <Label htmlFor="street">Street Address</Label>
              <Input
                id="street"
                placeholder="123 Dhanmondi Road, Suite 4B"
                value={formData.street}
                onChange={(e) => handleInputChange("street", e.target.value)}
                className="h-11"
                required
              />
            </div>

            {/* City & State */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  placeholder="Dhaka"
                  value={formData.city}
                  onChange={(e) => handleInputChange("city", e.target.value)}
                  className="h-11"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State/Division</Label>
                <Input
                  id="state"
                  placeholder="Dhaka Division"
                  value={formData.state}
                  onChange={(e) => handleInputChange("state", e.target.value)}
                  className="h-11"
                  required
                />
              </div>
            </div>

            {/* Postal Code & Country */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="zip-code">Postal Code</Label>
                <Input
                  id="zip-code"
                  placeholder="1200"
                  value={formData["zip-code"]}
                  onChange={(e) => handleInputChange("zip-code", e.target.value)}
                  className="h-11"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Select onValueChange={(value) => handleInputChange("country", value)} required>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select Country" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bangladesh">Bangladesh</SelectItem>
                    <SelectItem value="India">India</SelectItem>
                    <SelectItem value="Pakistan">Pakistan</SelectItem>
                    <SelectItem value="United States">United States</SelectItem>
                    <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Default Checkbox */}
            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id="isDefault"
                checked={formData.isDefault}
                onCheckedChange={(checked) =>
                  handleInputChange("isDefault", checked as boolean)
                }
              />
              <Label htmlFor="isDefault" className="text-sm text-gray-700">
                Set as default shipping address
              </Label>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3 pt-6 mt-auto">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="h-11 bg-transparent"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-11 bg-orange-500 hover:bg-orange-600 text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Address"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
