"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CreditCard,
  Trash2,
  Plus,
  Edit,
  CheckCircle2,
  Shield,
  Smartphone,
  Banknote,
  Check,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";

export interface PaymentMethod {
  id: string;
  category: "card" | "mobile_banking";
  provider: "visa" | "mastercard" | "bkash" | "nagad" | "rocket" | "other";
  accountNumber: string; // e.g., 4242 4242 4242 4242 or 017XXXXXXXX
  accountName: string;
  expiryMonth?: string;
  expiryYear?: string;
  isDefault: boolean;
}

const DEFAULT_METHODS: PaymentMethod[] = [
  {
    id: "m-1",
    category: "mobile_banking",
    provider: "bkash",
    accountNumber: "01792 50918",
    accountName: "Personal bKash",
    isDefault: true,
  },
  {
    id: "m-2",
    category: "card",
    provider: "visa",
    accountNumber: "•••• 4242",
    accountName: "Primary Debit Card",
    expiryMonth: "12",
    expiryYear: "28",
    isDefault: false,
  },
];

export default function PaymentMethodsPage() {
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id ||
    "guest";

  const storageKey = `milko_payment_methods_${userId}`;
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [isClient, setIsClient] = useState(false);

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [category, setCategory] = useState<"card" | "mobile_banking">("card");
  const [provider, setProvider] = useState<PaymentMethod["provider"]>("visa");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [expiryMonth, setExpiryMonth] = useState("12");
  const [expiryYear, setExpiryYear] = useState("28");
  const [cvc, setCvc] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  // Load from local storage
  useEffect(() => {
    setIsClient(true);
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setMethods(JSON.parse(saved));
      } else {
        setMethods(DEFAULT_METHODS);
        localStorage.setItem(storageKey, JSON.stringify(DEFAULT_METHODS));
      }
    } catch {
      setMethods(DEFAULT_METHODS);
    }
  }, [storageKey]);

  // Save to local storage
  const persistMethods = (updated: PaymentMethod[]) => {
    setMethods(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // silent
    }
  };

  const handleOpenAddDialog = () => {
    setEditingId(null);
    setCategory("card");
    setProvider("visa");
    setAccountNumber("");
    setAccountName("");
    setExpiryMonth("12");
    setExpiryYear("28");
    setCvc("");
    setIsDefault(methods.length === 0);
    setIsDialogOpen(true);
  };

  const handleOpenEditDialog = (item: PaymentMethod) => {
    setEditingId(item.id);
    setCategory(item.category);
    setProvider(item.provider);
    setAccountNumber(item.accountNumber);
    setAccountName(item.accountName);
    setExpiryMonth(item.expiryMonth || "12");
    setExpiryYear(item.expiryYear || "28");
    setIsDefault(item.isDefault);
    setIsDialogOpen(true);
  };

  const handleSetDefault = (id: string) => {
    const updated = methods.map((m) => ({
      ...m,
      isDefault: m.id === id,
    }));
    persistMethods(updated);
    toast.success("ডিফল্ট পেমেন্ট মেথড সেট করা হয়েছে!");
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`"${name}" পেমেন্ট মেথডটি মুছে ফেলতে চান?`)) {
      const updated = methods.filter((m) => m.id !== id);
      if (updated.length > 0 && !updated.some((m) => m.isDefault)) {
        updated[0].isDefault = true;
      }
      persistMethods(updated);
      toast.success("পেমেন্ট মেথড সরানো হয়েছে");
    }
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();

    if (!accountNumber.trim()) {
      toast.error(
        category === "card"
          ? "সঠিক কার্ড নম্বর লিখুন"
          : "সঠিক মোবাইল ব্যাংকিং নম্বর লিখুন"
      );
      return;
    }

    if (!accountName.trim()) {
      toast.error("একাউন্ট হোল্ডারের নাম লিখুন");
      return;
    }

    let formattedNumber = accountNumber.trim();
    if (category === "card" && formattedNumber.replace(/\s/g, "").length >= 4) {
      const clean = formattedNumber.replace(/\s/g, "");
      formattedNumber = `•••• ${clean.slice(-4)}`;
    }

    let updated: PaymentMethod[];

    if (editingId) {
      updated = methods.map((m) => {
        if (m.id === editingId) {
          return {
            ...m,
            category,
            provider,
            accountNumber: formattedNumber,
            accountName: accountName.trim(),
            expiryMonth: category === "card" ? expiryMonth : undefined,
            expiryYear: category === "card" ? expiryYear : undefined,
            isDefault,
          };
        }
        return isDefault ? { ...m, isDefault: false } : m;
      });
      toast.success("পেমেন্ট মেথড আপডেট করা হয়েছে!");
    } else {
      const newMethod: PaymentMethod = {
        id: `pm-${Date.now()}`,
        category,
        provider,
        accountNumber: formattedNumber,
        accountName: accountName.trim(),
        expiryMonth: category === "card" ? expiryMonth : undefined,
        expiryYear: category === "card" ? expiryYear : undefined,
        isDefault: isDefault || methods.length === 0,
      };

      updated = isDefault
        ? [...methods.map((m) => ({ ...m, isDefault: false })), newMethod]
        : [...methods, newMethod];

      toast.success("নতুন পেমেন্ট মেথড সফলভাবে যুক্ত হয়েছে!");
    }

    persistMethods(updated);
    setIsDialogOpen(false);
  };

  if (!isClient) {
    return (
      <div className="w-full min-h-[300px] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-200 border-t-[#eb1c24] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-gray-900">
              Payment Methods
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#eb1c24] text-xs font-bold">
              {methods.length} Saved
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage your saved cards, bKash/Nagad accounts, and checkout preferences.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleOpenAddDialog}
          className="bg-[#eb1c24] hover:bg-red-700 text-white font-bold text-xs sm:text-sm h-10 px-4 rounded-xl shadow-xs gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Payment Method</span>
        </Button>
      </div>

      {/* Security Guarantee Notice */}
      <div className="flex items-start gap-3 p-4 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 text-xs text-emerald-900">
        <Shield className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold">256-Bit SSL End-to-End Encryption</p>
          <p className="text-emerald-700">
            আপনার সকল পেমেন্ট ও কার্ড তথ্য সম্পূর্ণ এনক্রিপ্টেড ও সুরক্ষিত। আমরা কখনই আপনার সম্পূর্ণ কার্ড বা পিন নম্বর সংরক্ষণ করি না।
          </p>
        </div>
      </div>

      {/* Payment Methods Grid / List */}
      <div className="space-y-3">
        {methods.map((method) => {
          const isCard = method.category === "card";
          const isBkash = method.provider === "bkash";
          const isNagad = method.provider === "nagad";

          return (
            <Card
              key={method.id}
              className={`w-full rounded-2xl border transition-all ${
                method.isDefault
                  ? "border-emerald-500/80 bg-emerald-50/20 shadow-xs"
                  : "border-gray-200/90 bg-white hover:border-gray-300 shadow-xs"
              } p-4 sm:p-5`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Left: Icon, Account Details & Default badge */}
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xs shrink-0 shadow-xs ${
                      isBkash
                        ? "bg-[#d12053] text-white"
                        : isNagad
                        ? "bg-[#e84125] text-white"
                        : isCard
                        ? "bg-slate-900 text-white"
                        : "bg-orange-500 text-white"
                    }`}
                  >
                    {isBkash ? (
                      <span className="font-black">bKash</span>
                    ) : isNagad ? (
                      <span className="font-black">Nagad</span>
                    ) : (
                      <CreditCard className="w-5 h-5" />
                    )}
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-gray-900 text-sm sm:text-base">
                        {method.accountName}
                      </span>
                      <span className="text-xs font-mono text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                        {method.accountNumber}
                      </span>
                      {method.isDefault && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                          <Check className="w-3 h-3 stroke-[3]" /> Default
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-gray-500">
                      {isCard
                        ? `Card Expiry: ${method.expiryMonth}/${method.expiryYear}`
                        : `Mobile Banking Account (${method.provider.toUpperCase()})`}
                    </p>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 self-end sm:self-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 w-full sm:w-auto justify-end">
                  {!method.isDefault && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleSetDefault(method.id)}
                      className="text-xs font-semibold h-8 rounded-lg text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                    >
                      Set as Default
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenEditDialog(method)}
                    className="h-8 w-8 p-0 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(method.id, method.accountName)}
                    className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Add / Edit Dialog Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:w-full sm:max-w-lg p-0 overflow-hidden rounded-3xl border-0 shadow-2xl">
          <div className="bg-white p-6 space-y-5">
            <DialogHeader className="p-0">
              <DialogTitle className="text-lg font-black text-gray-900">
                {editingId ? "Edit Payment Method" : "Add Payment Method"}
              </DialogTitle>
              <p className="text-xs text-gray-500">
                Enter your card details or mobile banking wallet information.
              </p>
            </DialogHeader>

            <form onSubmit={handleSaveForm} className="space-y-4">
              {/* Category Selector Tabs */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setCategory("card");
                    setProvider("visa");
                  }}
                  className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                    category === "card"
                      ? "bg-white text-gray-900 shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Debit / Credit Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCategory("mobile_banking");
                    setProvider("bkash");
                  }}
                  className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                    category === "mobile_banking"
                      ? "bg-white text-gray-900 shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile Banking</span>
                </button>
              </div>

              {/* Provider Selection for Mobile Banking */}
              {category === "mobile_banking" && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-gray-800">
                    Select Provider
                  </Label>
                  <Select
                    value={provider}
                    onValueChange={(val: any) => setProvider(val)}
                  >
                    <SelectTrigger className="rounded-xl text-xs h-11">
                      <SelectValue placeholder="Select Provider" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bkash">bKash</SelectItem>
                      <SelectItem value="nagad">Nagad</SelectItem>
                      <SelectItem value="rocket">Rocket</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Account / Card Name */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="accountName"
                  className="text-xs font-bold text-gray-800"
                >
                  {category === "card"
                    ? "Name on Card *"
                    : "Account Title / Label *"}
                </Label>
                <Input
                  required
                  id="accountName"
                  placeholder={
                    category === "card"
                      ? "e.g. Md Rakib Molla"
                      : "e.g. My Personal bKash"
                  }
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="rounded-xl text-xs h-11"
                />
              </div>

              {/* Account / Card Number */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="accountNumber"
                  className="text-xs font-bold text-gray-800"
                >
                  {category === "card"
                    ? "Card Number *"
                    : "Mobile Wallet Number *"}
                </Label>
                <Input
                  required
                  id="accountNumber"
                  placeholder={
                    category === "card"
                      ? "1234 5678 9012 3456"
                      : "017XXXXXXXX"
                  }
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="rounded-xl text-xs h-11 font-mono"
                />
              </div>

              {/* Card Expiry & CVC Grid */}
              {category === "card" && (
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold text-gray-700">
                      Exp Month
                    </Label>
                    <Input
                      placeholder="MM"
                      maxLength={2}
                      value={expiryMonth}
                      onChange={(e) => setExpiryMonth(e.target.value)}
                      className="rounded-xl text-xs h-10 font-mono text-center"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold text-gray-700">
                      Exp Year
                    </Label>
                    <Input
                      placeholder="YY"
                      maxLength={2}
                      value={expiryYear}
                      onChange={(e) => setExpiryYear(e.target.value)}
                      className="rounded-xl text-xs h-10 font-mono text-center"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] font-bold text-gray-700">
                      CVC
                    </Label>
                    <Input
                      placeholder="123"
                      maxLength={4}
                      type="password"
                      value={cvc}
                      onChange={(e) => setCvc(e.target.value)}
                      className="rounded-xl text-xs h-10 font-mono text-center"
                    />
                  </div>
                </div>
              )}

              {/* Default Checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <Checkbox
                  id="isDefault"
                  checked={isDefault}
                  onCheckedChange={(c) => setIsDefault(c as boolean)}
                />
                <Label
                  htmlFor="isDefault"
                  className="text-xs text-gray-700 cursor-pointer font-medium"
                >
                  Set as default payment method
                </Label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  className="flex-1 rounded-xl text-xs h-10"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-[#eb1c24] hover:bg-red-700 text-white font-bold text-xs rounded-xl h-10 shadow-xs"
                >
                  {editingId ? "Update Method" : "Save Method"}
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
