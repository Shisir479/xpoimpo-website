"use client";

import { useState } from "react";
import { ArrowLeft, CreditCard, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import toast from "react-hot-toast";

export default function EditPaymentMethod() {
  const router = useRouter();
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id ||
    "guest";

  const storageKey = `milko_payment_methods_${userId}`;

  const [cardNumber, setCardNumber] = useState("•••• 4242");
  const [expirationDate, setExpirationDate] = useState("12/28");
  const [cvc, setCvc] = useState("123");
  const [nameOnCard, setNameOnCard] = useState("Primary Card");
  const [setAsDefault, setSetAsDefault] = useState(true);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const existingStr = localStorage.getItem(storageKey);
      const existing = existingStr ? JSON.parse(existingStr) : [];
      const cleanNumber = cardNumber.replace(/\s/g, "");
      const maskedNumber = cleanNumber.startsWith("••") ? cleanNumber : `•••• ${cleanNumber.slice(-4)}`;
      const [expMonth, expYear] = (expirationDate || "12/28").split("/");

      const newMethod = {
        id: `pm-${Date.now()}`,
        category: "card",
        provider: "visa",
        accountNumber: maskedNumber,
        accountName: nameOnCard.trim() || "Debit Card",
        expiryMonth: expMonth || "12",
        expiryYear: expYear || "28",
        isDefault: setAsDefault || existing.length === 0,
      };

      const updated = setAsDefault
        ? [...existing.map((m: any) => ({ ...m, isDefault: false })), newMethod]
        : [...existing, newMethod];

      localStorage.setItem(storageKey, JSON.stringify(updated));
      toast.success("Payment method updated successfully!");
      router.push("/dashboard/add-payment-method-form");
    } catch {
      toast.error("Unable to update payment method");
    }
  };

  return (
    <div className="w-full bg-white border border-gray-200/80 rounded-2xl shadow-xs p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard/add-payment-method-form">
          <Button variant="ghost" size="sm" className="p-0 h-auto">
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Button>
        </Link>
        <h1 className="text-lg font-black text-gray-900">
          Edit Payment Method
        </h1>
      </div>

      {/* Security Notice */}
      <div className="flex items-start gap-2 mb-6 p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800">
        <Shield className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
        <p>
          Your payment information is encrypted and secure. We never store your full card details.
        </p>
      </div>

      <form onSubmit={handleUpdate} className="space-y-4">
        {/* Card Number */}
        <div className="space-y-1.5">
          <Label htmlFor="cardNumber" className="text-xs font-bold text-gray-800">
            Card Number *
          </Label>
          <div className="relative">
            <Input
              id="cardNumber"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              className="pl-10 font-mono text-xs h-11 rounded-xl"
              placeholder="1234 1234 1234 1234"
            />
            <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
        </div>

        {/* Expiration Date and CVC */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="expirationDate" className="text-xs font-bold text-gray-800">
              Expiration Date (MM/YY)
            </Label>
            <Input
              id="expirationDate"
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
              placeholder="MM/YY"
              className="font-mono text-xs h-11 rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cvc" className="text-xs font-bold text-gray-800">
              CVC
            </Label>
            <Input
              id="cvc"
              value={cvc}
              onChange={(e) => setCvc(e.target.value)}
              placeholder="123"
              className="font-mono text-xs h-11 rounded-xl"
            />
          </div>
        </div>

        {/* Name on Card */}
        <div className="space-y-1.5">
          <Label htmlFor="nameOnCard" className="text-xs font-bold text-gray-800">
            Name on Card / Title *
          </Label>
          <Input
            id="nameOnCard"
            value={nameOnCard}
            onChange={(e) => setNameOnCard(e.target.value)}
            placeholder="John Doe"
            className="text-xs h-11 rounded-xl"
          />
        </div>

        {/* Checkboxes */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="setAsDefault"
              checked={setAsDefault}
              onCheckedChange={(checked) => setSetAsDefault(checked as boolean)}
            />
            <Label htmlFor="setAsDefault" className="text-xs font-medium text-gray-700 cursor-pointer">
              Set as default payment method
            </Label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/add-payment-method-form")}
            className="rounded-xl text-xs h-10"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="rounded-xl bg-[#eb1c24] hover:bg-red-700 text-white font-bold text-xs h-10 px-5"
          >
            Update Payment Method
          </Button>
        </div>
      </form>
    </div>
  );
}
