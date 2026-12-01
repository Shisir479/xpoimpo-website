"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAppSelector } from "@/redux/hooks";
import { useGetAllCategoryQuery } from "@/redux/featured/category/categoryApi";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

const UNITS = ["Piece", "KG", "Ton", "Meter", "Liter", "Box", "Carton", "Set", "Dozen"];

export default function VendorEditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params?.id as string;
  const token = useAppSelector((state: any) => state.auth?.token);

  const { data: categoriesData } = useGetAllCategoryQuery(undefined);
  const categories = Array.isArray(categoriesData) ? categoriesData : [];

  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [unit, setUnit] = useState("Piece");
  const [status, setStatus] = useState<"publish" | "draft">("publish");
  const [featuredImg, setFeaturedImg] = useState("");

  // B2B Info & Pricing
  const [moq, setMoq] = useState(1);
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState<string>("");
  const [currency, setCurrency] = useState<"BDT" | "USD">("BDT");
  const [priceUnit, setPriceUnit] = useState("Piece");
  const [showPrice, setShowPrice] = useState(true);
  const [negotiable, setNegotiable] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      if (!productId) return;
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1"}/product/${productId}`
        );
        const json = await res.json();
        const prod = json?.data || json;
        if (prod) {
          setName(prod.description?.name || "");
          setDescription(prod.description?.description || "");
          setUnit(prod.description?.unit || "Piece");
          setStatus(prod.description?.status || "publish");
          setFeaturedImg(prod.featuredImg || "");

          const firstCat = prod.brandAndCategories?.categories?.[0];
          setCategoryId(typeof firstCat === "object" ? firstCat?._id : firstCat || "");

          setMoq(prod.productInfo?.moq || 1);
          setSku(prod.productInfo?.sku || "");
          setPrice(prod.productInfo?.price !== undefined && prod.productInfo?.price !== null ? String(prod.productInfo.price) : "");
          setCurrency(prod.productInfo?.currency || "BDT");
          setPriceUnit(prod.productInfo?.priceUnit || prod.description?.unit || "Piece");
          setShowPrice(prod.productInfo?.showPrice !== false);
          setNegotiable(Boolean(prod.productInfo?.negotiable));
        }
      } catch (err) {
        toast.error("Failed to load product details");
      } finally {
        setFetching(false);
      }
    }
    loadProduct();
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        featuredImg: featuredImg.trim(),
        brandAndCategories: {
          categories: categoryId ? [categoryId] : [],
          tags: [],
        },
        description: {
          name,
          description,
          unit,
          status,
        },
        productInfo: {
          sku,
          moq: Number(moq) || 1,
          price: price ? Number(price) : undefined,
          currency,
          priceUnit,
          showPrice,
          negotiable,
        },
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1"}/product/update-product/${productId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (data.success) {
        toast.success("Product updated successfully!");
        router.push("/dashboard/vendor-dashboard/my-products");
      } else {
        toast.error(data.message || "Failed to update product");
      }
    } catch (err: any) {
      toast.error(err.message || "Error updating product");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="p-12 text-center text-sm text-gray-500">
        Loading product data...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-gray-200/90 shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/vendor-dashboard/my-products"
            className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <span className="text-xs font-bold text-[#eb1c24] uppercase tracking-wider">
              B2B Wholesale Catalog
            </span>
            <h1 className="text-xl font-black text-gray-900">Edit Product</h1>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-xs space-y-4">
              <h2 className="font-bold text-sm text-gray-900 border-b pb-2">
                Basic Product Information
              </h2>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Product Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Featured Image URL
                </label>
                <input
                  type="url"
                  value={featuredImg}
                  onChange={(e) => setFeaturedImg(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
                />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-xs space-y-4">
              <h2 className="font-bold text-sm text-gray-900 border-b pb-2">
                B2B Pricing & Minimum Order Quantity (MOQ)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    MOQ *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={moq}
                    onChange={(e) => setMoq(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Price (Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#eb1c24]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as "BDT" | "USD")}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none"
                  >
                    <option value="BDT">BDT (৳)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPrice}
                    onChange={(e) => setShowPrice(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span className="font-semibold text-gray-700">
                    Show Price Publicly
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={negotiable}
                    onChange={(e) => setNegotiable(e.target.checked)}
                    className="rounded text-[#eb1c24]"
                  />
                  <span className="font-semibold text-gray-700">
                    Price Negotiable
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-xs space-y-4">
              <h2 className="font-bold text-sm text-gray-900 border-b pb-2">
                Category & Status
              </h2>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat: any) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Unit
                </label>
                <select
                  value={unit}
                  onChange={(e) => {
                    setUnit(e.target.value);
                    setPriceUnit(e.target.value);
                  }}
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none"
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "publish" | "draft")}
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none"
                >
                  <option value="publish">Publish</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  SKU
                </label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold text-xs py-3 rounded-xl gap-1.5"
              >
                <Save size={15} />
                <span>{loading ? "Updating..." : "Update Product"}</span>
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
