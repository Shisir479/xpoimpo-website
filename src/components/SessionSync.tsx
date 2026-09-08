"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setUser, selectCurrentUser } from "@/redux/featured/auth/authSlice";

export default function SessionSync() {
  const { data: session } = useSession();
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);

  useEffect(() => {
    if (session?.user) {
      if (!currentUser) {
        dispatch(setUser(session.user));
      }
      const token = (session as any)?.accessToken;
      if (token && typeof window !== "undefined" && !localStorage.getItem("token")) {
        localStorage.setItem("token", token);
      }
    }
  }, [session, currentUser, dispatch]);

  return null;
}
