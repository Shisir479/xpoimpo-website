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
    if (session?.user && !currentUser) {
      dispatch(setUser(session.user));
    }
  }, [session, currentUser, dispatch]);

  return null;
}
