"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import toast, { Toaster } from "react-hot-toast";
import {
  useGetSingleUserQuery,
  useUpdateUserMutation,
} from "@/redux/featured/user/userApi";
import CloudinaryUploader from "@/components/CloudinaryUploader/CloudinaryUploader";
import { useSession } from "next-auth/react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { selectCurrentUser, setUser } from "@/redux/featured/auth/authSlice";
import { Loader2, User, Mail, Phone, FileText, Camera, Trash2, CheckCircle2 } from "lucide-react";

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
  const dispatch = useAppDispatch();

  const userId =
    (currentUser?._id as string) ||
    (currentUser?.id as string) ||
    (session?.user?.id as string) ||
    ((session?.user as any)?._id as string);

  const { data: userBackendData, isLoading: isUserLoading } = useGetSingleUserQuery(
    userId,
    {
      skip: !userId,
    }
  );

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
      toast.error("User session not found. Please log in again.");
      return;
    }

    const fullName = `${formData.firstName} ${formData.lastName}`.trim();
    const updatedUser: any = {
      name: fullName,
      email: formData.email,
      contactNo: formData.contactNo,
      bio: formData.bio,
      image: formData.image || "",
    };

    try {
      await updateUser({
        id: userId,
        userData: updatedUser,
      }).unwrap();

      // Update Redux state immediately so header and sidebar update seamlessly
      if (currentUser) {
        dispatch(
          setUser({
            ...currentUser,
            ...updatedUser,
          })
        );
      }

      toast.success("Profile updated successfully! 🎉", {
        duration: 3500,
        position: "top-right",
      });
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update profile. Please try again.", {
        duration: 3500,
        position: "top-right",
      });
    }
  };

  if (status === "loading" || (userId && isUserLoading && !formData.email)) {
    return (
      <div className="flex flex-col items-center justify-center p-16 space-y-3">
        <Loader2 className="w-9 h-9 animate-spin text-[#eb1c24]" />
        <p className="text-xs text-gray-500 font-medium">Loading profile...</p>
      </div>
    );
  }

  const initials =
    ((formData.firstName?.[0] || "") + (formData.lastName?.[0] || "")).toUpperCase() ||
    (formData.email?.[0] || "U").toUpperCase();

  return (
    <div className="w-full space-y-6">
      <Toaster />

      {/* Main Profile Card */}
      <Card className="w-full bg-white shadow-xs border border-gray-200/80 rounded-2xl overflow-hidden">
        {/* Profile Card Header */}
        <div className="bg-gradient-to-r from-[#1b263b] to-[#25354e] px-6 py-6 sm:px-8 sm:py-7 text-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Account Profile
              </h1>
              <p className="text-xs sm:text-sm text-gray-300 mt-1">
                Manage your personal info, avatar, and contact details
              </p>
            </div>
            {formData.email && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#85e449]/15 text-[#85e449] border border-[#85e449]/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Active Account
              </span>
            )}
          </div>
        </div>

        <CardContent className="p-5 sm:p-8">
          <div className="space-y-6">
            {/* Profile Photo Section */}
            <div className="p-5 rounded-2xl bg-gray-50/80 border border-gray-200/70">
              <label className="block text-xs sm:text-sm font-semibold text-gray-800 mb-3">
                Profile Photo
              </label>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                {/* Avatar Preview */}
                <div className="relative group">
                  <Avatar className="w-20 h-20 sm:w-24 sm:h-24 border-3 border-white shadow-md ring-2 ring-gray-200">
                    <AvatarImage
                      src={formData.image || "/default-profile.png"}
                      alt="Profile"
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-[#1b263b] text-[#85e449] font-bold text-xl sm:text-2xl">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </div>

                {/* Upload & Action Controls */}
                <div className="space-y-2 flex-1">
                  <CloudinaryUploader
                    currentImage={formData.image}
                    onUpload={(url) =>
                      setFormData((prev) => ({ ...prev, image: url }))
                    }
                    onRemove={() =>
                      setFormData((prev) => ({ ...prev, image: "" }))
                    }
                  />
                  <p className="text-[11px] text-gray-500">
                    Allowed formats: JPG, PNG, WEBP, GIF. Images are automatically optimized.
                  </p>
                </div>
              </div>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-gray-400" />
                  First Name
                </label>
                <Input
                  value={formData.firstName}
                  onChange={(e) =>
                    handleInputChange("firstName", e.target.value)
                  }
                  placeholder="e.g. John"
                  className="h-10 rounded-xl text-sm border-gray-300 focus:border-[#eb1c24] focus:ring-[#eb1c24]"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-gray-400" />
                  Last Name
                </label>
                <Input
                  value={formData.lastName}
                  onChange={(e) =>
                    handleInputChange("lastName", e.target.value)
                  }
                  placeholder="e.g. Doe"
                  className="h-10 rounded-xl text-sm border-gray-300 focus:border-[#eb1c24] focus:ring-[#eb1c24]"
                />
              </div>
            </div>

            {/* Email + Contact Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  Email Address
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  disabled
                  placeholder="your.email@example.com"
                  className="h-10 rounded-xl text-sm bg-gray-100/80 border-gray-200 text-gray-500 cursor-not-allowed"
                />
                <span className="text-[11px] text-gray-400 mt-1 block">
                  Email is linked to your login and cannot be changed.
                </span>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                  Contact Number
                </label>
                <Input
                  type="tel"
                  value={formData.contactNo}
                  onChange={(e) =>
                    handleInputChange("contactNo", e.target.value)
                  }
                  placeholder="e.g. 01700000000"
                  className="h-10 rounded-xl text-sm border-gray-300 focus:border-[#eb1c24] focus:ring-[#eb1c24]"
                />
              </div>
            </div>

            {/* Bio Field */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-gray-400" />
                Bio / About Me
              </label>
              <Textarea
                value={formData.bio}
                onChange={(e) => handleInputChange("bio", e.target.value)}
                className="w-full min-h-[90px] resize-none rounded-xl text-sm border-gray-300 focus:border-[#eb1c24] focus:ring-[#eb1c24]"
                placeholder="Write a few words about yourself or your delivery instructions..."
              />
            </div>

            {/* Notifications Checkbox */}
            <div className="flex items-start sm:items-center gap-3 pt-2">
              <Checkbox
                id="notifications"
                checked={formData.notifications}
                onCheckedChange={(checked) =>
                  handleInputChange("notifications", checked as boolean)
                }
                className="mt-0.5 sm:mt-0 data-[state=checked]:bg-[#eb1c24] data-[state=checked]:border-[#eb1c24]"
              />
              <label
                htmlFor="notifications"
                className="text-xs sm:text-sm font-medium text-gray-700 cursor-pointer select-none leading-tight"
              >
                Receive email notifications about order progress, shipping updates, and offers
              </label>
            </div>

            {/* Save Button Bar */}
            <div className="pt-5 border-t border-gray-100 flex items-center justify-end gap-3">
              <Button
                onClick={handleSave}
                disabled={isUpdating}
                className="bg-[#eb1c24] hover:bg-[#d0171f] text-white px-7 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                {isUpdating ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving changes...</span>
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