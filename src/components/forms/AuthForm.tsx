/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useAuthHandlers } from "@/lib/authActions";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "../ui/button";
import Image from "next/image";
import InputField from "../shared/InputField";

type AuthFormProps = {
  type: "login" | "register";
};

type FormData = {
  name?: string;
  email: string;
  password: string;
  role: "customer" | "sr";
  contactNo?: string;
  union?: string;
  thana?: string;
  upazila?: string;
  district?: string;
};

export default function AuthForm({ type }: AuthFormProps) {
  const isLogin = type === "login";
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();
  const { handleRegister, handleLogin } = useAuthHandlers();
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"customer" | "sr">("customer");

  const onSubmit = async (data: FormData) => {
    setError("");
    setLoading(true);
    try {
      if (type === "register") {
        const payload: any = {
          name: data.name,
          email: data.email,
          password: data.password,
          role: "customer",
          contactNo: data.contactNo,
        };
        await handleRegister(payload);
        router.push(`/auth/login`);
      } else {
        const userRole = await handleLogin(data);
        if (userRole === "vendor" || userRole === "seller") {
          router.push("/dashboard/vendor-dashboard");
        } else if (userRole === "admin" || userRole === "super-admin") {
          window.location.href =
            process.env.NEXT_PUBLIC_ADMIN_URL || "https://xpoimpo-admin.vercel.app";
        } else {
          router.push("/");
        }
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-white border border-gray-200 rounded-sm shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Brand Panel */}
        <div
          className="hidden md:flex md:col-span-5 bg-[#111827] bg-cover bg-center relative text-white p-8 flex-col justify-between"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgba(17,24,39,0.78), rgba(17,24,39,0.9)), url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=80')",
          }}
        >
          <div>
            <Link href="/" className="text-2xl font-black tracking-tight text-white">
              Xpo<span className="text-[#eb1c24]">impo</span>
            </Link>
            <p className="text-xs text-gray-400 mt-1">
              Global B2B Wholesale Marketplace
            </p>
          </div>
          <div className="space-y-3">
            <h2 className="text-xl font-bold leading-snug">
              Connect with Verified Manufacturers &amp; Buyers
            </h2>
            <p className="text-xs text-gray-300 leading-relaxed">
              Manage your wholesale catalog, respond to live RFQs, and close bulk orders directly.
            </p>
          </div>
          <div className="text-[11px] text-gray-400 border-t border-white/10 pt-4">
            ✓ Verified Suppliers · ✓ Direct Quotes · ✓ Bulk Trade
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-8 text-black">
          <div className="mb-6">
            <Link href="/" className="md:hidden text-xl font-black text-gray-900">
              Xpo<span className="text-[#eb1c24]">impo</span>
            </Link>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 capitalize mt-1 md:mt-0">
              {type} to Dashboard
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Enter your credentials to access your account
            </p>
          </div>
          <div>
            {/* form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {type === "register" && (
              <InputField
                label="Name"
                id="name"
                placeholder="Name"
                register={register("name", { required: true })}
                error={errors.name && "Name is required"}
              />
          )}

          <InputField
            label="Email"
            id="email"
            type="email"
            placeholder="Email"
            register={register("email", { required: true })}
            error={errors.email && "Email is required"}
          />

          <div className="relative">
            <InputField
              label="Password"
              id="password"
              placeholder="Password"
              type={showPassword ? "text" : "password"}
              icon={showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              onIconClick={() => setShowPassword(!showPassword)}
              register={register("password", {
                required: "Password is required",
                validate: (value) =>
                  value.length >= 6 || "Password must be 6 characters long",
              })}
              error={errors.password?.message}
            />
          </div>
          {/* Remember me & Forgot password */}
          <div className="flex justify-between items-center text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="accent-black" />
              Remember me
            </label>
            <Link href="#" className="hover:underline">
              Forgot password?
            </Link>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}
          {/* submit btn  */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold rounded-sm py-2.5 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            <span>
              {loading
                ? type === "register"
                  ? "Registering..."
                  : "Logging in..."
                : type === "register"
                ? "Register"
                : "Login"}
            </span>
          </Button>
        </form>
        {/* reg / login link */}
        <div className="mt-4 text-sm text-center space-y-2">
          <p>
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <Link
              href={isLogin ? "/auth/register" : "/auth/login"}
              className="underline underline-offset-4 font-medium"
            >
              {isLogin ? "Register" : "Login"}
            </Link>
          </p>

          <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <Link
              href="/auth/register-vendor"
              className="py-2 px-3 rounded-sm border border-gray-200 hover:border-[#eb1c24] hover:text-[#eb1c24] text-gray-700 font-semibold text-center transition"
            >
              Register as Supplier
            </Link>
            <Link
              href="/auth/register-buyer"
              className="py-2 px-3 rounded-sm border border-gray-200 hover:border-gray-900 hover:text-gray-900 text-gray-700 font-semibold text-center transition"
            >
              Register as Buyer
            </Link>
          </div>
        </div>
      </div>
      </div>
    </div>
    </div>
  );
}
