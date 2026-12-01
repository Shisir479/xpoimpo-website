/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import slugify from "slugify";
import { useForm, SubmitHandler, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, Plus, Trash2, ArrowUpRight, Layers, FileText, Package, DollarSign, Image as ImageIcon, Tags, Check } from "lucide-react";

import { Button } from "../ui/button";
import { ImageUploader } from "../shared/ImageUploader";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Checkbox } from "../ui/checkbox";
import MultipleSelector from "../ui/multiselect";

import { useGetAllCategoriesQuery } from "@/redux/featured/categories/categoryApi";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/featured/auth/authSlice";
import { useSession } from "next-auth/react";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";
import { setTags } from "@/redux/featured/tags/tagsSlice";
import { setCategories } from "@/redux/featured/categories/categorySlice";

import {
  useCreateProductMutation,
  useGetPaginatedAdminProductsQuery,
} from "@/redux/featured/products/productsApi";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useGetAllTagsQuery } from "@/redux/featured/tags/tagsApi";
import RichTextEditor from "../editor/RichTextEditor";
import { createProductZodSchema } from "./formSchema";
import { useGetAllBrandsQuery } from "@/redux/featured/brands/brandsApi";
import VariantManager from "./VariantManager";
import { FeaturesManager, CareInstructionsManager } from "./DynamicFieldsManager";

export type Option = {
  value: string;
  label: string;
  disable?: boolean;
};

export type Specification = {
  key: string;
  value: string;
};

type ProductFormValues = z.infer<typeof createProductZodSchema>;

export default function AddProductForm() {
  const [description, setDescription] = useState("");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id;
  const { data: shopsData } = useGetAllShopsQuery(undefined);
  const shops = Array.isArray(shopsData?.data)
    ? shopsData.data
    : Array.isArray(shopsData)
    ? shopsData
    : [];
  const myShop = shops.find(
    (s: any) => s.vendorId?._id === userId || s.vendorId === userId
  );
  const [createProduct] = useCreateProductMutation();
  const { data: categoriesData, isLoading: isCategoriesLoading } =
    useGetAllCategoriesQuery(undefined);
  const { data: tagsData, isLoading: isTagsLoading } =
    useGetAllTagsQuery(undefined);
  const { data: brands } = useGetAllBrandsQuery(undefined);
  const [productsLimit, setProductsLimit] = useState(10);
  const { data: allProductsResp, isLoading: isProductsLoading } =
    useGetPaginatedAdminProductsQuery({ limit: productsLimit });

  const allProducts = allProductsResp?.data ?? [];
  const hasMoreProducts = allProducts.length < (allProductsResp?.meta?.total ?? 0);

  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [galleryImage, setGalleryImage] = useState<File[]>([]);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(createProductZodSchema as any) as any,
    defaultValues: {
      brandAndCategories: {
        categories: [],
        tags: [],
      },
      description: {
        name: "",
        slug: "",
        unit: "Piece",
        description: "",
        status: "publish",
      },
      productType: "simple",
      productInfo: {
        moq: 1,
        sku: "",
        supplyCapacity: "",
        sampleAvailable: false,
        customizationAvailable: false,
        countryOfOrigin: "Bangladesh",
        leadTime: "",
        width: "",
        height: "",
        length: "",
        weight: "",
        packagingDetails: "",
        price: null,
        currency: "BDT",
        priceUnit: "Piece",
        showPrice: true,
        negotiable: false,
        status: "publish",
      },
      specifications: [{ key: "", value: "" }],
      commission: {
        regularType: "percentage",
        regularValue: 0,
        retailType: "percentage",
        retailValue: 0,
      },
      isFeatured: false,
      isTopProduct: false,
      sortOrder: 0,
      relatedProducts: [],
      productHighlights: [],
      featuresAndBenefits: [],
      careInstructions: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "specifications",
  });

  const onSubmit: SubmitHandler<ProductFormValues> = async (data) => {
    const submitToast = toast.loading("Submitting Product...");
    try {
      const formData = new FormData();

      if (featuredImage) formData.append("featuredImgFile", featuredImage);
      if (galleryImage.length)
        galleryImage.forEach((file) =>
          formData.append("galleryImagesFiles", file)
        );

      const cleanDescription = description.replace(/<\/?[^>]+(>|$)/g, "");

      const sanitizedAttributes = data.attributes?.map((attr) => ({
        ...attr,
        values: attr.values.map((v) => v.trim()).filter(Boolean),
      }));

      const payload = {
        ...data,
        ...(myShop?._id ? { shopId: myShop._id } : {}),
        productHighlights: data.productHighlights || [],
        featuresAndBenefits: data.featuresAndBenefits || [],
        careInstructions: data.careInstructions || [],
        attributes: sanitizedAttributes,
        description: {
          ...data.description,
          description: cleanDescription,
          status: data.productInfo.status,
        },
      };

      formData.append("data", JSON.stringify(payload));

      await createProduct(formData).unwrap();
      toast.success("Product Created successfully!", { id: submitToast });

      form.reset();
      setFeaturedImage(null);
      setGalleryImage([]);
      router.push("/dashboard/vendor-dashboard/my-products");
    } catch (error: any) {
      const errorMessage =
        error?.data?.errorSources?.[0]?.message ||
        error?.data?.message ||
        error?.message ||
        "Something went wrong!";
      toast.error(errorMessage, { id: submitToast });
    }
  };

  const onErrors = (errors: any) => {};

  useEffect(() => {
    if (tagsData) {
      dispatch(setTags(tagsData));
    }
    if (categoriesData) {
      dispatch(setCategories(categoriesData));
    }
  }, [dispatch, tagsData, categoriesData]);

  const simplifiedCategories: Option[] =
    categoriesData?.map((cat: any) => ({
      value: cat._id,
      label: cat.name,
    })) ?? [];

  const simplifiedTags: Option[] =
    tagsData?.data?.map((tag: any) => ({
      value: tag._id,
      label: tag.name,
    })) ?? [];

  const simplifiedProducts: Option[] =
    allProducts?.map((prod: any) => ({
      value: prod._id,
      label: prod.description?.name || "Unnamed Product",
    })) ?? [];

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit as any, onErrors)}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* ═══════════════════════════════════════════════════════════════
            MAIN COLUMN (LEFT - 8 cols): Core B2B Details & Specifications
        ═══════════════════════════════════════════════════════════════ */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: General Product Information */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <FileText className="w-5 h-5 text-[#eb1c24]" />
              <h2 className="text-base font-bold text-gray-900">
                General Product Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="description.name"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel className="text-xs font-bold text-gray-700 uppercase">Product Title *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. 100% Cotton Crewneck T-Shirts / Leather Bags"
                        className="h-10 text-sm"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          const newSlug = slugify(e.target.value, {
                            lower: true,
                            strict: true,
                          });
                          form.setValue("description.slug", newSlug, {
                            shouldValidate: true,
                          });
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description.slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-500">URL Slug</FormLabel>
                    <FormControl>
                      <Input placeholder="auto-generated-slug" className="h-9 text-xs bg-gray-50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700">Product Structure</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="simple">Simple (Single Specification)</SelectItem>
                        <SelectItem value="variable">Variable (Colors, Sizes, Materials)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description.description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-bold text-gray-700 uppercase">Product Description & Overview</FormLabel>
                  <RichTextEditor
                    value={description}
                    onChange={(content: any) => setDescription(content)}
                    placeholder="Provide full wholesale specifications, production standards, and material info..."
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Card 2: B2B Sourcing, MOQ & Wholesale Pricing */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <Package className="w-5 h-5 text-[#eb1c24]" />
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  B2B Sourcing, MOQ & Wholesale Terms
                </h2>
                <p className="text-xs text-gray-500">Configure Minimum Order Quantity (MOQ) and optional wholesale unit pricing.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="productInfo.moq"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-bold text-gray-700">Minimum Order Quantity (MOQ) *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="e.g. 50"
                        min="1"
                        className="h-10 text-sm font-semibold"
                        value={field.value || ""}
                        onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 1)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description.unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-bold text-gray-700">Sourcing Unit *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-10 text-sm">
                          <SelectValue placeholder="Select unit" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Piece">Piece</SelectItem>
                        <SelectItem value="KG">KG</SelectItem>
                        <SelectItem value="Ton">Ton</SelectItem>
                        <SelectItem value="Meter">Meter</SelectItem>
                        <SelectItem value="Liter">Liter</SelectItem>
                        <SelectItem value="Box">Box</SelectItem>
                        <SelectItem value="Carton">Carton</SelectItem>
                        <SelectItem value="Set">Set</SelectItem>
                        <SelectItem value="Dozen">Dozen</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productInfo.sku"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-600">Product SKU / Code</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. B2B-001" className="h-10 text-sm" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Optional Wholesale Price Box */}
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
                    <DollarSign size={14} className="text-[#eb1c24]" /> Wholesale Price (Optional)
                  </h4>
                  <p className="text-[11px] text-gray-500">Leave blank to display &quot;Contact for Price&quot; on the website.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <FormField
                  control={form.control}
                  name="productInfo.price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-gray-600">Price Amount</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="e.g. 250"
                          min="0"
                          className="h-9 text-sm bg-white"
                          value={field.value !== null && field.value !== undefined ? field.value : ""}
                          onChange={(e) => field.onChange(e.target.value === "" ? null : parseFloat(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="productInfo.currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-gray-600">Currency</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value || "BDT"}
                      >
                        <FormControl>
                          <SelectTrigger className="h-9 text-sm bg-white">
                            <SelectValue placeholder="Currency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="BDT">BDT (৳)</SelectItem>
                          <SelectItem value="USD">USD ($)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="productInfo.priceUnit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-gray-600">Unit Label</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Piece" className="h-9 text-sm bg-white" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <FormField
                  control={form.control}
                  name="productInfo.showPrice"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border bg-white p-2.5 shadow-2xs">
                      <div className="space-y-0.5">
                        <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">Show Price Publicly</FormLabel>
                        <p className="text-[10px] text-gray-400">Off = &quot;Contact for Price&quot;</p>
                      </div>
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="productInfo.negotiable"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border bg-white p-2.5 shadow-2xs">
                      <div className="space-y-0.5">
                        <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">Price Negotiable</FormLabel>
                        <p className="text-[10px] text-gray-400">Depends on order volume</p>
                      </div>
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Production & Logistics Attributes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <FormField
                control={form.control}
                name="productInfo.supplyCapacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700">Supply Capacity</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 10,000 Pcs / Month" className="h-9 text-xs" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productInfo.leadTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700">Estimated Lead Time</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 7-15 business days" className="h-9 text-xs" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productInfo.countryOfOrigin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold text-gray-700">Country of Origin</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Bangladesh" className="h-9 text-xs" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="productInfo.packagingDetails"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-gray-700">Packaging Details</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. 50 pcs per export master carton, poly bag wrapped" className="h-9 text-xs" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Capability Switches */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <FormField
                control={form.control}
                name="productInfo.sampleAvailable"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-3 bg-gray-50/50">
                    <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">Sample Available for Buyers?</FormLabel>
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productInfo.customizationAvailable"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-3 bg-gray-50/50">
                    <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">OEM / Customization Available?</FormLabel>
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Card 3: Product Variations (if variable) */}
          {form.watch("productType") === "variable" && (
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
                <Layers className="w-5 h-5 text-[#eb1c24]" />
                <h2 className="text-base font-bold text-gray-900">Product Variations & Attributes</h2>
              </div>
              <VariantManager form={form} />
            </div>
          )}

          {/* Card 4: Product Specifications Table */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-700" />
                <h2 className="text-base font-bold text-gray-900">Custom Specifications</h2>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ key: "", value: "" })}
                className="text-xs h-8"
              >
                <Plus size={14} className="mr-1" /> Add Specification
              </Button>
            </div>

            <div className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-3">
                  <FormField
                    control={form.control}
                    name={`specifications.${index}.key`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input placeholder="Property (e.g. Fabric, Grade)" className="h-9 text-xs" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`specifications.${index}.value`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input placeholder="Value (e.g. 100% Combed Cotton)" className="h-9 text-xs" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                    className="text-gray-400 hover:text-red-500 h-9 w-9"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Card 5: Highlights & Care */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-6 space-y-5">
            <h2 className="text-base font-bold text-gray-900 pb-2 border-b border-gray-100">
              Features, Highlights & Instructions
            </h2>
            <div className="space-y-6">
              <FeaturesManager form={form} name="productHighlights" label="Product Highlights" />
              <FeaturesManager form={form} name="featuresAndBenefits" label="Features & Benefits" />
              <CareInstructionsManager form={form} name="careInstructions" label="Care & Handling Instructions" />
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            SIDEBAR COLUMN (RIGHT - 4 cols): Media, Organization & Actions
        ═══════════════════════════════════════════════════════════════ */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card: Action / Publish Box (Sticky) */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-5 space-y-4">
            <h3 className="font-bold text-sm text-gray-900 pb-2 border-b">Publishing Status</h3>

            <FormField
              control={form.control}
              name="description.status"
              render={({ field }) => (
                <FormItem>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-10 text-xs">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="publish">🟢 Publish to Catalog</SelectItem>
                      <SelectItem value="draft">🟡 Draft (Hidden)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="pt-2 flex flex-col gap-2">
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="w-full bg-[#eb1c24] hover:bg-[#c71118] text-white font-bold h-10 shadow-sm"
              >
                {form.formState.isSubmitting ? "Saving Product..." : "Publish Product"}
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={form.formState.isSubmitting}
                onClick={() => {
                  form.setValue("description.status", "draft");
                  form.setValue("productInfo.status", "draft");
                  form.handleSubmit(onSubmit, onErrors)();
                }}
                className="w-full h-9 text-xs"
              >
                <Save size={14} className="mr-1.5" /> Save as Draft
              </Button>
            </div>
          </div>

          {/* Card: Product Media */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b">
              <ImageIcon className="w-4 h-4 text-[#eb1c24]" />
              <h3 className="font-bold text-sm text-gray-900">Product Media</h3>
            </div>

            <ImageUploader
              setGalleryImage={setGalleryImage}
              setFeaturedImage={setFeaturedImage}
            />

            <FormField
              control={form.control}
              name="video"
              render={({ field }) => (
                <FormItem className="pt-2">
                  <FormLabel className="text-xs text-gray-600">Video Link (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="url"
                      placeholder="https://youtube.com/watch?v=..."
                      className="h-9 text-xs"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Card: Categories & Tags */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b">
              <Tags className="w-4 h-4 text-[#eb1c24]" />
              <h3 className="font-bold text-sm text-gray-900">Organization</h3>
            </div>

            <FormField
              control={form.control}
              name="brandAndCategories.categories"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-gray-700">Categories *</FormLabel>
                  <FormControl>
                    {isCategoriesLoading ? (
                      <Input className="animate-pulse h-9 text-xs" placeholder="Loading Categories..." />
                    ) : (
                      <MultipleSelector
                        value={
                          field.value
                            .map((val) => simplifiedCategories.find((opt) => opt.value === val))
                            .filter(Boolean) as Option[]
                        }
                        onChange={(options) => field.onChange(options.map((opt) => opt.value))}
                        defaultOptions={simplifiedCategories}
                        placeholder="Select categories..."
                        emptyIndicator={<p className="text-center text-xs">No categories found.</p>}
                      />
                    )}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="brandAndCategories.tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-gray-700">Tags</FormLabel>
                  <FormControl>
                    {isTagsLoading ? (
                      <Input className="animate-pulse h-9 text-xs" placeholder="Loading Tags..." />
                    ) : (
                      <MultipleSelector
                        value={
                          (field.value || [])
                            .map((val) => simplifiedTags.find((opt) => opt.value === val))
                            .filter(Boolean) as Option[]
                        }
                        onChange={(options) => field.onChange(options.map((opt) => opt.value))}
                        defaultOptions={simplifiedTags}
                        placeholder="Select tags..."
                        emptyIndicator={<p className="text-center text-xs">No tags found.</p>}
                      />
                    )}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Card: Related Products */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-5 space-y-4">
            <h3 className="font-bold text-sm text-gray-900 pb-2 border-b">Cross-Catalog Products</h3>
            <FormField
              control={form.control}
              name="relatedProducts"
              render={({ field }: { field: any }) => (
                <FormItem>
                  <FormLabel className="text-xs text-gray-600">Related Products</FormLabel>
                  <FormControl>
                    {isProductsLoading ? (
                      <Input className="animate-pulse h-9 text-xs" placeholder="Loading Products..." />
                    ) : (
                      <MultipleSelector
                        value={
                          (field.value || [])
                            .map((val: string) => simplifiedProducts.find((opt: Option) => opt.value === val))
                            .filter(Boolean) as Option[]
                        }
                        onChange={(options) => field.onChange(options.map((opt) => opt.value))}
                        options={simplifiedProducts}
                        defaultOptions={simplifiedProducts}
                        placeholder="Link related products..."
                        hasMore={hasMoreProducts}
                        onLoadMore={() => setProductsLimit((prev) => prev + 10)}
                      />
                    )}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Card: Visibility & Badges */}
          <div className="bg-white rounded-xl border border-gray-200/90 shadow-xs p-5 space-y-3">
            <h3 className="font-bold text-sm text-gray-900 pb-2 border-b">Showcase Badges</h3>

            <FormField
              control={form.control}
              name="isFeatured"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-2.5 bg-gray-50/50">
                  <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">Featured in Showcase</FormLabel>
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isTopProduct"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-2.5 bg-gray-50/50">
                  <FormLabel className="cursor-pointer text-xs font-semibold text-gray-800">Top Reviewed Supplier Item</FormLabel>
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>
      </form>
    </Form>
  );
}
