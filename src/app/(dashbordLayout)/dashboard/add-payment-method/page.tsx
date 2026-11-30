"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import toast from "react-hot-toast";

export default function AddPaymentMethod() {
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

  const [formData, setFormData] = useState({
    cardNumber: "",
    expirationDate: "",
    cvc: "",
    nameOnCard: "",
    setAsDefault: false,
    saveCard: true,
  });

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.cardNumber.trim()) {
      toast.error("Enter a valid card number");
      return;
    }
    if (!formData.nameOnCard.trim()) {
      toast.error("Enter name as shown on card");
      return;
    }

    try {
      const existingStr = localStorage.getItem(storageKey);
      const existing = existingStr ? JSON.parse(existingStr) : [];
      const cleanNumber = formData.cardNumber.replace(/\s/g, "");
      const maskedNumber = `•••• ${cleanNumber.slice(-4) || "0000"}`;

      const [expMonth, expYear] = (formData.expirationDate || "12/28").split("/");

      const newMethod = {
        id: `pm-${Date.now()}`,
        category: "card",
        provider: "visa",
        accountNumber: maskedNumber,
        accountName: formData.nameOnCard.trim(),
        expiryMonth: expMonth || "12",
        expiryYear: expYear || "28",
        isDefault: formData.setAsDefault || existing.length === 0,
      };

      const updated = formData.setAsDefault
        ? [...existing.map((m: any) => ({ ...m, isDefault: false })), newMethod]
        : [...existing, newMethod];

      localStorage.setItem(storageKey, JSON.stringify(updated));
      toast.success("Payment method added successfully!");
      router.push("/dashboard/add-payment-method-form");
    } catch {
      toast.error("Unable to save payment method");
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-gray-200/80 shadow-xs p-4 sm:p-6">
      <Card className="rounded-2xl border-0 shadow-none">
        <CardHeader className="p-0 pb-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/add-payment-method-form">
              <Button variant="ghost" size="sm" className="p-0 h-auto">
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </Button>
            </Link>
            <h1 className="text-lg font-black text-gray-900">
              Add Payment Method
            </h1>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {/* Security notice */}
          <div className="flex items-center gap-2 p-3 mb-5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-gray-600">
            <Lock className="h-4 w-4 text-green-600 shrink-0" />
            <span>
              Your payment information is encrypted and secure. We never store your full card details.
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Card Number */}
            <div className="space-y-1.5">
              <Label htmlFor="cardNumber" className="text-xs font-bold text-gray-800">
                Card Number *
              </Label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <CreditCard className="h-4 w-4" />
                </span>
                <Input
                  required
                  id="cardNumber"
                  placeholder="1234 5678 9012 3456"
                  inputMode="numeric"
                  className="h-11 pl-9 rounded-xl text-xs font-mono"
                  value={formData.cardNumber}
                  onChange={(e) => handleInputChange("cardNumber", e.target.value)}
                />
              </div>
            </div>

            {/* Expiration / CVC */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="expirationDate" className="text-xs font-bold text-gray-800">
                  Expiration Date (MM/YY)
                </Label>
                <Input
                  id="expirationDate"
                  placeholder="MM/YY"
                  className="h-11 rounded-xl text-xs font-mono"
                  value={formData.expirationDate}
                  onChange={(e) => handleInputChange("expirationDate", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cvc" className="text-xs font-bold text-gray-800">
                  CVC / CVV
                </Label>
                <Input
                  id="cvc"
                  placeholder="123"
                  maxLength={4}
                  type="password"
                  className="h-11 rounded-xl text-xs font-mono"
                  value={formData.cvc}
                  onChange={(e) => handleInputChange("cvc", e.target.value)}
                />
              </div>
            </div>

            {/* Name on Card */}
            <div className="space-y-1.5">
              <Label htmlFor="nameOnCard" className="text-xs font-bold text-gray-800">
                Name on Card *
              </Label>
              <Input
                required
                id="nameOnCard"
                placeholder="John Doe"
                className="h-11 rounded-xl text-xs"
                value={formData.nameOnCard}
                onChange={(e) => handleInputChange("nameOnCard", e.target.value)}
              />
            </div>

            {/* Options */}
            <div className="flex flex-col gap-2 pt-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="setAsDefault"
                  checked={formData.setAsDefault}
                  onCheckedChange={(checked) =>
                    handleInputChange("setAsDefault", checked as boolean)
                  }
                />
                <Label htmlFor="setAsDefault" className="text-xs text-gray-700 cursor-pointer">
                  Set as default payment method
                </Label>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard/add-payment-method-form")}
                className="h-10 rounded-xl text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-10 rounded-xl bg-[#eb1c24] hover:bg-red-700 text-white font-bold text-xs px-5 shadow-xs"
              >
                Save Payment Method
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
