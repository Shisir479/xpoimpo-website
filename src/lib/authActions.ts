/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRegisterUserMutation } from "@/redux/featured/auth/authApi";
import { getSession, signIn } from "next-auth/react";
import toast from "react-hot-toast";
import { useAppDispatch } from "@/redux/hooks";
import { setUser } from "@/redux/featured/auth/authSlice";

export function useAuthHandlers() {
  const dispatch = useAppDispatch();
  const [registerUser] = useRegisterUserMutation();

  const handleRegister = async (data: {
    name?: string;
    email: string;
    password: string;
  }) => {
    try {
      await registerUser(data).unwrap();
      toast.success("Registration successful! Check your email for OTP.");
      return data.email;
    } catch (err: any) {
      throw new Error(err?.data?.message || "Registration failed");
    }
  };

  const handleLogin = async (data: { email: string; password: string }) => {
    const res = await signIn("credentials", {
      redirect: false,
      email: data.email,
      password: data.password,
    });

    if (res?.error) {
      if (res.error.includes("Email not verified")) {
        throw new Error("Please verify your email first. Check your inbox for OTP.");
      }
      throw new Error("Invalid credentials");
    }

    const session = await getSession();
    if (session?.user) {
      dispatch(setUser(session.user));
      const token = (session as any)?.accessToken;
      if (token && typeof window !== "undefined") {
        localStorage.setItem("token", token);
      }
      toast.success("Login successful");
      return (session.user as any)?.role || "customer";
    } else {
      toast.error("Login failed — no session found");
    }
  };

  return { handleRegister, handleLogin };
}
