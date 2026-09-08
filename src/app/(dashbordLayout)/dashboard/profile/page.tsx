"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import toast, { Toaster } from "react-hot-toast";
import { useGetSingleUserQuery, useUpdateUserMutation } from "@/redux/featured/user/userApi";
import CloudinaryUploader from "@/components/CloudinaryUploader/CloudinaryUploader";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { Loader2 } from "lucide-react";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  contactNo: string;
  bio: string;
  notifications: boolean;
  image?: string;
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);

  const userId =
    (currentUser?._id as string) ||
    (currentUser?.id as string) ||
    (session?.user?.id as string) ||
    ((session?.user as any)?._id as string);

  const { data: userBackendData } = useGetSingleUserQuery(userId, {
    skip: !userId,
  });

  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();

  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    contactNo: "",
    bio: "",
    notifications: true,
    image: "",
  });

  // Populate data when session or userBackendData is available
  useEffect(() => {
    const activeUser = userBackendData || currentUser || session?.user;
    if (activeUser) {
      const nameParts = (activeUser.name || "").split(" ");
      const rawUser = activeUser as any;

      setFormData({
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(" ") || "",
        email: rawUser.email || "",
        contactNo: rawUser.contactNo || "",
        bio: rawUser.bio || "",
        notifications: true,
        image: rawUser.image || "",
      });
    }
  }, [session, currentUser, userBackendData]);

  const handleInputChange = (
    field: keyof FormData,
    value: string | boolean | number
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!userId) {
      toast.error("User ID not found");
      return;
    }

    const updatedUser: any = {
      name: `${formData.firstName} ${formData.lastName}`.trim(),
      email: formData.email,
      contactNo: formData.contactNo,
      bio: formData.bio,
      image: formData.image,
    };

    try {
      await updateUser({
        id: userId,
        userData: updatedUser,
      }).unwrap();

      toast.success("Profile updated successfully ✅", {
        duration: 3000,
        position: "top-right",
      });
    } catch {
      toast.error("Profile update failed ❌", {
        duration: 3000,
        position: "top-right",
      });
    }
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#eb1c24]" />
      </div>
    );
  }

  const initials = (formData.firstName?.[0] || "") + (formData.lastName?.[0] || "");

  return (
    <div className="w-full">
      <Toaster />

      <Card className="w-full bg-white shadow-xs border border-gray-200/80 rounded-2xl overflow-hidden">
        <CardContent className="p-5 sm:p-8">
          <div className="border-b border-gray-100 pb-5 mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Profile Information
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Update your account details and profile photo
            </p>
          </div>

          <div className="space-y-6">
            {/* Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                  First Name
                </label>
                <Input
                  value={formData.firstName}
                  onChange={(e) =>
                    handleInputChange("firstName", e.target.value)
                  }
                  placeholder="First Name"
                  className="h-10 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                  Last Name
                </label>
                <Input
                  value={formData.lastName}
                  onChange={(e) =>
                    handleInputChange("lastName", e.target.value)
                  }
                  placeholder="Last Name"
                  className="h-10 rounded-lg text-sm"
                />
              </div>
            </div>

            {/* Email + Contact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  disabled
                  onChange={(e) =>
                    handleInputChange("email", e.target.value)
                  }
                  placeholder="Email Address"
                  className="h-10 rounded-lg text-sm bg-gray-50 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                  Contact Number
                </label>
                <Input
                  type="tel"
                  value={formData.contactNo}
                  onChange={(e) =>
                    handleInputChange("contactNo", e.target.value)
                  }
                  placeholder="e.g. 01700000000"
                  className="h-10 rounded-lg text-sm"
                />
              </div>
            </div>

            {/* Bio */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                Bio
              </label>
              <Textarea
                value={formData.bio}
                onChange={(e) => handleInputChange("bio", e.target.value)}
                className="w-full min-h-[100px] resize-none rounded-lg text-sm"
                placeholder="Tell us a little about yourself..."
              />
            </div>

            {/* Profile Picture */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-3">
                Profile Photo
              </label>
              <div className="flex flex-wrap items-center gap-5 p-4 rounded-xl bg-gray-50/80 border border-gray-100">
                <Avatar className="w-16 h-16 border-2 border-white shadow-xs">
                  <AvatarImage
                    src={formData.image || "/default-profile.png"}
                    alt="Profile"
                  />
                  <AvatarFallback className="bg-[#1b263b] text-[#85e449] font-bold text-lg">
                    {initials || "U"}
                  </AvatarFallback>
                </Avatar>

                <div className="flex flex-col gap-1">
                  <CloudinaryUploader
                    onUpload={(url) =>
                      setFormData((prev) => ({ ...prev, image: url }))
                    }
                  />
                  <span className="text-[11px] text-gray-400">
                    JPG, PNG, or WEBP. Max size 2MB.
                  </span>
                </div>
              </div>
            </div>

            {/* Notifications */}
            <div className="flex items-center gap-3 pt-2">
              <Checkbox
                id="notifications"
                checked={formData.notifications}
                onCheckedChange={(checked) =>
                  handleInputChange("notifications", checked as boolean)
                }
              />
              <label
                htmlFor="notifications"
                className="text-xs sm:text-sm font-medium text-gray-700 cursor-pointer select-none"
              >
                Receive email updates about order status and promotions
              </label>
            </div>

            {/* Save Button */}
            <div className="pt-4 border-t border-gray-100 flex justify-end">
              <Button
                onClick={handleSave}
                disabled={isUpdating}
                className="bg-[#eb1c24] hover:bg-[#d0171f] text-white px-7 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-xs cursor-pointer"
              >
                {isUpdating ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </div>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}