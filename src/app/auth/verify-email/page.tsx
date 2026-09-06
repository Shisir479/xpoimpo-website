"use client";

import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { useVerifyEmailMutation, useResendOtpMutation } from "@/redux/featured/auth/authApi";
import { Button } from "@/components/ui/button";
import InputField from "@/components/shared/InputField";
import toast from "react-hot-toast";

type FormData = {
  otp: string;
};

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const router = useRouter();
  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    setError("");
    try {
      await verifyEmail({ email, otp: data.otp }).unwrap();
      toast.success("Email verified successfully!");
      router.push("/auth/login");
    } catch (err: unknown) {
      const errorMessage = err && typeof err === 'object' && 'data' in err 
        ? (err as { data?: { message?: string } }).data?.message 
        : "Invalid or expired OTP";
      setError(errorMessage || "Invalid or expired OTP");
    }
  };

  const handleResendOtp = async () => {
    try {
      await resendOtp({ email }).unwrap();
      toast.success("New OTP sent to your email");
    } catch (err: unknown) {
      const errorMessage = err && typeof err === 'object' && 'data' in err 
        ? (err as { data?: { message?: string } }).data?.message 
        : "Failed to resend OTP";
      toast.error(errorMessage || "Failed to resend OTP");
    }
  };

  return (
    <section className="min-h-screen mx-auto overflow-hidden flex justify-center flex-col w-96 md:w-[450px] lg:w-[666px] sm:px-8">
      <Link href="/">
        <div className="flex justify-center">
          <h1 className="bg-base lg:text-3xl font-bold text-xl">Milko</h1>
        </div>
      </Link>
      <h2 className="my-6 capitalize text-center">Verify Your Email</h2>
      <div className="bg-white border px-5 py-5 border-gray-300 rounded-lg text-black">
        <p className="text-sm text-center mb-4">
          We sent a verification code to <strong>{email}</strong>
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <InputField
            label="Enter OTP"
            id="otp"
            placeholder="Enter 6-digit code"
            register={register("otp", {
              required: "OTP is required",
              pattern: {
                value: /^\d{6}$/,
                message: "OTP must be 6 digits",
              },
            })}
            error={errors.otp?.message}
            maxLength={6}
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Verifying..." : "Verify Email"}
          </Button>

          <div className="text-center text-sm">
            <p>
              Didn&apos;t receive the code?{" "}
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={isResending}
                className="underline underline-offset-4 font-medium hover:text-blue-600"
              >
                {isResending ? "Sending..." : "Resend OTP"}
              </button>
            </p>
          </div>
        </form>

        <div className="mt-4 text-sm text-center">
          <Link href="/auth/login" className="underline underline-offset-4 font-medium">
            Back to Login
          </Link>
        </div>
      </div>
    </section>
  );
}
