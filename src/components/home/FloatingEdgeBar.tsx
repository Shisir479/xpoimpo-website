"use client";

import Link from "next/link";
import { useAppSelector } from "@/redux/hooks";
import { selectCartItems } from "@/redux/featured/cart/cartSlice";
import { ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";

export default function FloatingEdgeBar() {
  const [isClient, setIsClient] = useState(false);
  const cartItems = useAppSelector(selectCartItems);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <aside className="fixed right-0 top-1/2 -translate-y-1/2 hidden md:flex md:z-40">
      <div className="bg-[#1b263b] text-white shadow-2xl border-l-2 border-[#85e449] rounded-l-2xl w-[60px]">
        <ul className="flex flex-col items-center justify-center">
          <li className="w-full relative">
            <Link
              href="/dashboard/checkout"
              className="flex flex-col text-white items-center justify-center py-4 w-full hover:bg-[#85e449] hover:text-[#1b263b] transition-all rounded-l-2xl group"
              aria-label="Cart"
              title="Cart"
            >
              <ShoppingCart size={22} className="group-hover:scale-110 transition-transform" />
              <span className="text-[11px] font-bold mt-1">Cart</span>
              {isClient && cartItems.length > 0 && (
                <span className="absolute -top-1 -left-2 h-5 min-w-5 px-1 rounded-full text-[10px] font-bold bg-[#85e449] text-[#1b263b] group-hover:bg-[#1b263b] group-hover:text-white border-2 border-white flex items-center justify-center shadow-md">
                  {cartItems.length}
                </span>
              )}
            </Link>
          </li>
        </ul>
      </div>
    </aside>
  );
}