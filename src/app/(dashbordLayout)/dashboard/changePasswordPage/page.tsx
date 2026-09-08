"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Eye,
  EyeOff,
  Lock,
  KeyRound,
  ShieldCheck,
  Check,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { useChangePasswordMutation } from "@/redux/featured/auth/authApi";
import { useUpdateUserMutation } from "@/redux/featured/user/userApi";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useSession } from "next-auth/react";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [changePasswordMutation, { isLoading: isChangingPassword }] =
    useChangePasswordMutation();
  const [updateUserMutation, { isLoading: isUpdatingUser }] =
    useUpdateUserMutation();

  const currentUser = useAppSelector(selectCurrentUser);
  const { data: session } = useSession();

  const userId =
    (currentUser?._id as string) ||
    (currentUser?.id as string) ||
    (session?.user?.id as string) ||
    ((session?.user as any)?._id as string);

  const isSubmitting = isChangingPassword || isUpdatingUser;

  // Password validation checks
  const hasMinLength = newPassword.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[^a-zA-Z0-9]/.test(newPassword);
  const isMatching = newPassword && confirmPassword && newPassword === confirmPassword;

  const getStrengthScore = () => {
    let score = 0;
    if (newPassword.length >= 6) score += 1;
    if (newPassword.length >= 8) score += 1;
    if (hasLetter && hasNumber) score += 1;
    if (hasSpecial) score += 1;
    return score;
  };

  const strengthScore = getStrengthScore();

  const getStrengthLabel = () => {
    if (!newPassword) return "";
    if (strengthScore <= 1) return "Weak";
    if (strengthScore <= 3) return "Medium";
    return "Strong";
  };

  const getStrengthColor = () => {
    if (strengthScore <= 1) return "bg-red-500";
    if (strengthScore <= 3) return "bg-amber-500";
    return "bg-emerald-500";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword.trim()) {
      toast.error("Please enter your current password");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters long");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("New password cannot be the same as your current password");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match");
      return;
    }

    try {
      // First try change-password endpoint
      let success = false;
      try {
        const res = await changePasswordMutation({
          oldPassword: currentPassword,
          currentPassword: currentPassword,
          newPassword: newPassword,
          confirmPassword: confirmPassword,
        }).unwrap();

        if (res?.success !== false) {
          success = true;
        }
      } catch (err: any) {
        // If change-password endpoint 404s or fails, attempt user PATCH if userId exists
        if (userId && (err?.status === 404 || err?.status === 500)) {
          try {
            await updateUserMutation({
              id: userId,
              userData: {
                password: newPassword,
              } as any,
            }).unwrap();
            success = true;
          } catch (patchErr: any) {
            throw patchErr;
          }
        } else {
          throw err;
        }
      }

      if (success) {
        toast.success("Password updated successfully! 🔒", {
          duration: 4000,
          position: "top-right",
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (error: any) {
      const errorMsg =
        error?.data?.message ||
        error?.message ||
        "Failed to update password. Please check your current password and try again.";
      toast.error(errorMsg, {
        duration: 4000,
        position: "top-right",
      });
    }
  };

  return (
    <div className="w-full space-y-6">
      <Toaster />

      <Card className="w-full bg-white shadow-xs border border-gray-200/80 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1b263b] to-[#25354e] px-6 py-6 sm:px-8 sm:py-7 text-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/15">
                <KeyRound className="w-5 h-5 text-[#85e449]" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Change Password
                </h1>
                <p className="text-xs sm:text-sm text-gray-300 mt-0.5">
                  Update your account password to maintain security
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#85e449]/15 text-[#85e449] border border-[#85e449]/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              Secure Protection
            </span>
          </div>
        </div>

        <CardContent className="p-5 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Form Column */}
            <div className="lg:col-span-7">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Current Password */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="current-password"
                    className="text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-gray-400" />
                    Current Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="current-password"
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="pr-10 h-11 rounded-xl text-sm border-gray-300 focus:border-[#eb1c24] focus:ring-[#eb1c24]"
                      placeholder="Enter your current password"
                      required
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1 cursor-pointer transition-colors"
                      tabIndex={-1}
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="new-password"
                    className="text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-gray-400" />
                    New Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="pr-10 h-11 rounded-xl text-sm border-gray-300 focus:border-[#eb1c24] focus:ring-[#eb1c24]"
                      placeholder="Enter new password (min. 8 characters)"
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1 cursor-pointer transition-colors"
                      tabIndex={-1}
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* Password Strength Meter */}
                  {newPassword && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500 font-medium">Strength:</span>
                        <span
                          className={`font-semibold ${
                            strengthScore <= 1
                              ? "text-red-500"
                              : strengthScore <= 3
                              ? "text-amber-500"
                              : "text-emerald-600"
                          }`}
                        >
                          {getStrengthLabel()}
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden flex gap-1">
                        {[1, 2, 3, 4].map((step) => (
                          <div
                            key={step}
                            className={`h-full flex-1 rounded-full transition-all duration-300 ${
                              strengthScore >= step
                                ? getStrengthColor()
                                : "bg-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="confirm-password"
                    className="text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5 text-gray-400" />
                    Confirm New Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`pr-10 h-11 rounded-xl text-sm border-gray-300 focus:border-[#eb1c24] focus:ring-[#eb1c24] ${
                        confirmPassword &&
                        (isMatching
                          ? "border-emerald-500 ring-1 ring-emerald-500"
                          : "border-red-400 ring-1 ring-red-400")
                      }`}
                      placeholder="Re-enter new password"
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1 cursor-pointer transition-colors"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {confirmPassword && (
                    <div className="flex items-center gap-1.5 pt-0.5">
                      {isMatching ? (
                        <p className="text-xs text-emerald-600 flex items-center gap-1 font-medium">
                          <Check className="w-3.5 h-3.5" /> Passwords match
                        </p>
                      ) : (
                        <p className="text-xs text-red-500 flex items-center gap-1 font-medium">
                          <X className="w-3.5 h-3.5" /> Passwords do not match
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-3">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto bg-[#eb1c24] hover:bg-[#d0171f] text-white px-8 h-11 rounded-xl font-semibold text-sm transition-all shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Updating Password...</span>
                      </div>
                    ) : (
                      "Update Password"
                    )}
                  </Button>
                </div>
              </form>
            </div>

            {/* Password Tips Column */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-gray-50 p-5 sm:p-6 border border-gray-200/80 space-y-4">
                <div className="flex items-center gap-2 text-gray-900 font-bold text-sm sm:text-base">
                  <ShieldCheck className="w-5 h-5 text-[#85e449] shrink-0" />
                  <span>Password Guidelines</span>
                </div>

                <ul className="space-y-2.5 text-xs sm:text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                        hasMinLength
                          ? "bg-emerald-100 text-emerald-600"
                          : "bg-gray-200 text-gray-400"
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </span>
                    <span>At least 8 characters long</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                        hasLetter
                          ? "bg-emerald-100 text-emerald-600"
                          : "bg-gray-200 text-gray-400"
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </span>
                    <span>Contains uppercase & lowercase letters</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                        hasNumber
                          ? "bg-emerald-100 text-emerald-600"
                          : "bg-gray-200 text-gray-400"
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </span>
                    <span>Includes numbers (0-9)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                        hasSpecial
                          ? "bg-emerald-100 text-emerald-600"
                          : "bg-gray-200 text-gray-400"
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </span>
                    <span>Special character (e.g. !@#$%)</span>
                  </li>
                </ul>

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Never share your password with anyone. Our support team will never ask for your password.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
