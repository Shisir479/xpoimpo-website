"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Edit, Trash2, MapPin, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useGetSingleUserQuery, useUpdateUserMutation } from "@/redux/featured/user/userApi";
import toast from "react-hot-toast";

export default function AddressesPage() {
  const { data: session } = useSession();
  const [deletingIndex, setDeletingIndex] = useState<number | null>(null);
  const [settingDefault, setSettingDefault] = useState<number | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    street: "",
    city: "",
    state: "",
    "zip-code": "",
    country: "",
    type: "shipping" as "billing" | "shipping",
    isDefault: false,
  });
  
  const userId = session?.user?.id;
  const {
    data: user,
    isLoading,
    isError,
  } = useGetSingleUserQuery(userId!, { skip: !userId });

  const [updateUser] = useUpdateUserMutation();

  const handleDeleteAddress = async (index: number) => {
    if (!userId) return;
    
    const email = user?.email || session?.user?.email;
    if (!email) {
      toast.error("User email not found");
      return;
    }
    
    setDeletingIndex(index);
    try {
      const existingAddresses = Array.isArray(user?.address) ? user.address : [];
      const updatedAddresses = existingAddresses.filter((_, i: number) => i !== index);
      await updateUser({
        id: userId,
        userData: { email, address: updatedAddresses }
      }).unwrap();
      toast.success("Address deleted successfully");
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete address");
    } finally {
      setDeletingIndex(null);
    }
  };

  const handleSetDefault = async (index: number) => {
    if (!userId) return;
    
    const email = user?.email || session?.user?.email;
    if (!email) {
      toast.error("User email not found");
      return;
    }
    
    setSettingDefault(index);
    try {
      const existingAddresses = Array.isArray(user?.address) ? user.address : [];
      const updatedAddresses = existingAddresses.map((addr, i: number) => ({
        ...addr,
        isDefault: i === index
      }));
      
      await updateUser({
        id: userId,
        userData: { email, address: updatedAddresses }
      }).unwrap();
      toast.success("Default address updated");
    } catch (error) {
      console.error("Set default error:", error);
      toast.error("Failed to update default address");
    } finally {
      setSettingDefault(null);
    }
  };

  const handleEditAddress = (index: number) => {
    const address = user?.address?.[index];
    if (address) {
      setEditForm({
        title: address.title || "",
        street: address.street || "",
        city: address.city || "",
        state: address.state || "",
        "zip-code": address["zip-code"] || "",
        country: address.country || "",
        type: address.type || "shipping",
        isDefault: address.isDefault || false,
      });
      setEditingIndex(index);
    }
  };

  const handleUpdateAddress = async () => {
    if (!userId || editingIndex === null) return;
    
    const email = user?.email || session?.user?.email;
    if (!email) {
      toast.error("User email not found");
      return;
    }
    
    try {
      const existingAddresses = Array.isArray(user?.address) ? user.address : [];
      const updatedAddresses = existingAddresses.map((addr, i) => {
        if (i === editingIndex) {
          return { ...editForm };
        }
        return editForm.isDefault ? { ...addr, isDefault: false } : { ...addr };
      });

      await updateUser({
        id: userId,
        userData: { email, address: updatedAddresses }
      }).unwrap();
      
      toast.success("Address updated successfully");
      setEditingIndex(null);
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Update error:", error);
      toast.error("Failed to update address");
    }
  };

  if (isLoading) {
    return (
      <div className="w-full p-6 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading addresses...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full p-6">
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">Failed to load addresses</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (!user?.address?.length) {
    return (
      <div className="w-full p-6">
        <h1 className="text-2xl font-semibold mb-8">My Addresses</h1>
        <div className="text-center py-12">
          <MapPin className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500 mb-6">No addresses found. Add your first address to get started.</p>
          <Link href="/dashboard/add-new-address">
            <Button className="bg-orange-500 hover:bg-orange-600">
              <MapPin className="h-4 w-4 mr-2" />
              Add New Address
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-foreground">My Addresses</h1>
        <Link href="/dashboard/add-new-address" className="md:hidden">
          <Button className="bg-orange-500 hover:bg-orange-600">
            <MapPin className="h-4 w-4 mr-2" />
            Add New
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {user.address.map((addr, idx: number) => (
          <Card
            key={idx}
            className={`${
              addr.isDefault
                ? "border-orange-200 bg-orange-50/30 ring-1 ring-orange-200"
                : "border-border hover:border-orange-200 transition-colors"
            }`}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-foreground">
                    {addr.title || `Address ${idx + 1}`}
                  </h3>
                  {addr.isDefault && (
                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-medium">
                      Default
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-1">
                  <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-8 w-8 p-0 hover:bg-orange-100"
                        onClick={() => handleEditAddress(idx)}
                        title="Edit address"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Edit Address</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Type</Label>
                          <Select onValueChange={(value) => setEditForm({...editForm, type: value as "billing" | "shipping"})} value={editForm.type}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="shipping">Shipping</SelectItem>
                              <SelectItem value="billing">Billing</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input value={editForm.title} onChange={(e) => setEditForm({...editForm, title: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <Label>Street</Label>
                          <Input value={editForm.street} onChange={(e) => setEditForm({...editForm, street: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-2">
                            <Label>City</Label>
                            <Input value={editForm.city} onChange={(e) => setEditForm({...editForm, city: e.target.value})} />
                          </div>
                          <div className="space-y-2">
                            <Label>State</Label>
                            <Input value={editForm.state} onChange={(e) => setEditForm({...editForm, state: e.target.value})} />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-2">
                            <Label>Zip Code</Label>
                            <Input value={editForm["zip-code"]} onChange={(e) => setEditForm({...editForm, "zip-code": e.target.value})} />
                          </div>
                          <div className="space-y-2">
                            <Label>Country</Label>
                            <Select onValueChange={(value) => setEditForm({...editForm, country: value})} value={editForm.country}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Bangladesh">Bangladesh</SelectItem>
                                <SelectItem value="India">India</SelectItem>
                                <SelectItem value="Pakistan">Pakistan</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox checked={editForm.isDefault} onCheckedChange={(checked) => setEditForm({...editForm, isDefault: checked as boolean})} />
                          <Label>Set as default</Label>
                        </div>
                        <Button onClick={handleUpdateAddress} className="w-full bg-orange-500 hover:bg-orange-600">
                          Update Address
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 w-8 p-0 hover:bg-red-100 text-red-600"
                    onClick={() => handleDeleteAddress(idx)}
                    disabled={deletingIndex === idx}
                    title="Delete address"
                  >
                    {deletingIndex === idx ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="text-sm text-muted-foreground space-y-1 mb-4">
                <p className="font-medium">{addr.street}</p>
                <p>{addr.city}, {addr.state} {addr["zip-code"]}</p>
                <p>{addr.country}</p>
                <p className="text-xs text-gray-500 capitalize">Type: {addr.type}</p>
              </div>

              {!addr.isDefault && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-orange-600 border-orange-200 hover:bg-orange-50"
                  onClick={() => handleSetDefault(idx)}
                  disabled={settingDefault === idx}
                >
                  {settingDefault === idx ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Setting...
                    </>
                  ) : (
                    "Set as Default"
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="hidden md:flex justify-start mt-8">
        <Link href="/dashboard/add-new-address">
          <Button className="bg-orange-500 hover:bg-orange-600">
            <MapPin className="h-4 w-4 mr-2" />
            Add New Address
          </Button>
        </Link>
      </div>
    </div>
  );
}
