"use client";

import { useEffect, useMemo, useState, useRef } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ChevronDown, ChevronUp, ShoppingCart, Filter, X } from "lucide-react"
import Image from "next/image"
import { useGetPaginatedProductsQuery } from "@/redux/featured/product/productApi"
import { useGetAllCategoryQuery } from "@/redux/featured/category/categoryApi"
import { useAppDispatch, useAppSelector } from "@/redux/hooks"
import { addToCart, selectCartItems } from "@/redux/featured/cart/cartSlice"
import toast from 'react-hot-toast'
import clsx from 'clsx'
import ProductCard from "@/components/product/ProductCard"
import type { RemoteProduct } from '@/types/product'
import MobileBottomNav from "@/components/home/MobileBottomNav"
import { trackViewItemList, trackAddToCart, trackSelectItem } from '@/utils/gtm'

interface Product {
  id: string | number;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  category: string;
  size: string[];
  colors: string[];
  image: string;
}

interface FilterState {
  // categories will store stable ids (slug or _id) to avoid matching on display names
  categories: string[];
  brands: string[];
  priceRanges: string[];
  sizes: string[];
  colors: string[];
}

const products: Product[] = [
  {
    id: 1,
    name: "Adidas Grey Men's T-shirt",
    brand: "Adidas",
    price: 40.0,
    originalPrice: 50.0,
    category: "Men",
    size: ["Large", "XL", "Medium"],
    colors: ["Grey"],
    image: "/grey-adidas-t-shirt-men.png",
  },
  {
    id: 2,
    name: "Manlac Red Boys",
    brand: "Manlac",
    price: 50.0,
    originalPrice: 65.0,
    category: "Kids",
    size: ["Small", "Medium", "Large"],
    colors: ["Red", "Multi-Color"],
    image: "/red-boys-patterned-shirt.png",
  },
  {
    id: 3,
    name: "Louise Vuitton Pure Black Shirt",
    brand: "Louis Vuitton",
    price: 30.0,
    originalPrice: 45.0,
    category: "Men",
    size: ["Large", "XL"],
    colors: ["Black"],
    image: "/placeholder-zhcvp.png",
  },
  {
    id: 4,
    name: "Manlac Red Boys",
    brand: "Manlac",
    price: 50.0,
    category: "Kids",
    size: ["Medium", "Large"],
    colors: ["Red", "Multi-Color"],
    image: "/red-boys-patterned-shirt.png",
  },
  {
    id: 5,
    name: "Louise Vuitton Pure Black Shirt",
    brand: "Louis Vuitton",
    price: 30.0,
    category: "Men",
    size: ["Small", "Medium", "Large", "XL"],
    colors: ["Black"],
    image: "/placeholder-zhcvp.png",
  },
  {
    id: 6,
    name: "Adidas Grey Men's T-shirt",
    brand: "Adidas",
    price: 40.0,
    category: "Men",
    size: ["Small", "Medium", "Large"],
    colors: ["Grey"],
    image: "/grey-adidas-casual-t-shirt.png",
  },
  {
    id: 7,
    name: "Louise Vuitton Pure Black Shirt",
    brand: "Louis Vuitton",
    price: 30.0,
    category: "Men",
    size: ["Small", "Medium", "Large"],
    colors: ["Black"],
    image: "/placeholder-zhcvp.png",
  },
  {
    id: 8,
    name: "Adidas Grey Men's T-shirt",
    brand: "Adidas",
    price: 40.0,
    category: "Men",
    size: ["Small", "Medium", "Large"],
    colors: ["Grey"],
    image: "/grey-adidas-casual-t-shirt.png",
  },
  {
    id: 9,
    name: "Manlac Red Boys",
    brand: "Manlac",
    price: 50.0,
    category: "Kids",
    size: ["Small", "Medium", "Large"],
    colors: ["Red", "Multi-Color"],
    image: "/red-boys-patterned-shirt.png",
  },
];

const filterOptions = {
  // categories is a placeholder list used only when the categories API is not available.
  // The real category list will be derived at runtime from the category API.
  categories: ["Men", "Women", "Kids"],
  brands: ["Adidas", "Tommy Hilfiger", "Nike", "Gucci", "Louis Vuitton"],
  priceRanges: [
    "Under ৳10,000",
    "৳10,000 – ৳30,000",
    "৳30,000 – ৳60,000",
    "৳60,000 – ৳100,000",
    "Above ৳100,000 (৳1 Lakh +)",
  ],
  sizes: ["Large", "Small", "Medium", "XL", "XXL"],
  colors: [
    "Black",
    "White",
    "Green",
    "Multi-Color",
    "Pink",
    "Yellow",
    "Red",
    "Grey",
  ],
};

const defaultFilters: FilterState = {
  categories: [],
  brands: [],
  priceRanges: [],
  sizes: [],
  colors: [],
};

const formatPrice = (value: number) => {
  // Show literal ৳ symbol and format the number with no decimals for compact UI
  const n = Number(value) || 0;
  return `৳${n.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

// Capitalize a color/label string for display (e.g. "red" -> "Red", "multi-color" -> "Multi-color")
const capitalize = (s: unknown) => {
  const str = String(s ?? "").trim();
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

import { useSearchParams } from "next/navigation";

export default function ProductListing() {
  const dispatch = useAppDispatch()
  const cartItems = useAppSelector(selectCartItems)
  const searchParams = useSearchParams();
  const initCategory = searchParams.get("category");

  const [filters, setFilters] = useState<FilterState>(() => ({
    ...defaultFilters,
    categories: initCategory ? [initCategory] : [],
  }))
  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    brands: false,
    priceRanges: false,
    sizes: false,
    colors: false,
  });
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  // RTK Query - Paginated products
  const {
    data: paginatedData,
    isLoading: apiIsLoading,
    isError: apiIsError,
    isFetching,
  } = useGetPaginatedProductsQuery({
    page: currentPage,
    limit: 30,
    search: searchQuery
  });

  // categories from API
  const { data: apiCategories } = useGetAllCategoryQuery();

  const apiProducts = paginatedData?.data || [];
  const hasNextPage = paginatedData?.pagination?.hasNextPage || false;
  const totalItems = paginatedData?.pagination?.totalItems || 0;

  // small type-safe extractor to get a stable id from remote category-like objects
  const stableCatId = (c: unknown): string => {
    if (!c || typeof c !== "object") return "";
    const obj = c as Record<string, unknown>;
    if (typeof obj.slug === "string" && obj.slug) return obj.slug;
    if (typeof obj._id === "string" && obj._id) return obj._id;
    if (typeof obj.id === "string" && obj.id) return obj.id;
    if (typeof obj.name === "string" && obj.name) return obj.name;
    return "";
  };

  // map API products to local Product shape; keep demo `products` as fallback
  const sourceProducts: Product[] = useMemo(() => {
    if (!apiProducts) return products;

    return (apiProducts as RemoteProduct[]).map((prod: RemoteProduct) => {
      // create a local typed view for fields that are missing in RemoteProduct
      const p = prod as RemoteProduct & {
        specifications?: Array<{ key?: string; value?: unknown }>;
        brandAndCategories?: {
          brand?: string | { name?: string };
          categories?: Array<{ _id?: string; name?: string; slug?: string }>;
          tags?: Array<{ name?: string }>;
        };
      };

      // brand extraction: brand may be string or object, fall back to tags/categories
      let brand = "";
      const bRaw = p.brandAndCategories?.brand;
      if (typeof bRaw === "string") brand = bRaw;
      else if (
        bRaw &&
        typeof bRaw === "object" &&
        typeof (bRaw as { name?: unknown }).name === "string"
      )
        brand = (bRaw as { name?: string }).name ?? "";
      else
        brand =
          p.brandAndCategories?.tags?.[0]?.name ??
          p.brandAndCategories?.categories?.[0]?.name ??
          "";

      // price logic: use salePrice if > 0, otherwise use regular price
      const salePrice = Number(p.productInfo?.salePrice ?? 0);
      const regularPrice = Number(p.productInfo?.price ?? 0);
      const price = salePrice > 0 ? salePrice : regularPrice;
      const originalPrice = salePrice > 0 ? regularPrice : undefined;

      // colors: look into specifications for keys like 'color' or 'Color'
      const specs = Array.isArray(p.specifications) ? p.specifications : [];
      const colors = specs
        .filter(
          (s) => typeof s?.key === "string" && /color/i.test(s.key) && s?.value
        )
        .map((s) => capitalize(s.value));

      return {
        id: p._id,
        name: p.description?.name ?? "",
        brand,
        price,
        originalPrice,
        // keep product category as a stable id if available (use slug > _id > name)
        category:
          p.brandAndCategories?.categories && p.brandAndCategories.categories[0]
            ? stableCatId(p.brandAndCategories.categories[0])
            : "",
        size: [],
        colors,
        image: p.featuredImg ?? "/default_product.jpg",
      };
    });
  }, [apiProducts]);

  // derive category filter items from API categories (fall back to static list)
  const categoryFilterItems: { id: string; label: string }[] = useMemo(() => {
    if (!apiCategories || apiCategories.length === 0)
      return filterOptions.categories.map((s) => ({ id: s, label: s }));

    // map to display label but keep stable id (slug/_id) as value
    return apiCategories.map((c) => {
      const id = c.slug ?? c._id ?? c.id ?? c.name ?? "unknown";
      const label = c.name ?? c.label ?? id;
      return { id, label };
    });
  }, [apiCategories]);

  // build a lookup to map category label (name) -> stable id (slug/_id/name)
  const categoryNameToId = useMemo(() => {
    const map: Record<string, string> = {};
    if (!apiCategories) return map;
    apiCategories.forEach((c) => {
      const id = c.slug ?? c._id ?? c.id ?? c.name ?? "";
      const label = c.name ?? c.label ?? id;
      if (label) map[label] = id;
      if (id) map[id] = id;
    });
    return map;
  }, [apiCategories]);

  // derive dynamic filter options from actual product data
  const derivedFilters: {
    brands: string[];
    colors: string[];
    priceRanges: string[];
    getRange: (price: number) => string;
  } = useMemo(() => {
    const brandsSet = new Set<string>();
    const colorsSet = new Set<string>();
    const prices: number[] = [];

    sourceProducts.forEach((p) => {
      if (p.brand) brandsSet.add(p.brand);
      if (Array.isArray(p.colors))
        p.colors.forEach((c) => c && colorsSet.add(capitalize(c)));
      if (typeof p.price === "number" && Number.isFinite(p.price))
        prices.push(p.price);
    });

    // Use fixed BDT ranges provided by the user
    const priceRangesFinal = filterOptions.priceRanges;
    const thresholds = [0, 10000, 30000, 60000, 100000];

    const getRange = (price: number): string => {
      // Assume `price` is expressed in the same unit as the thresholds (here we
      // keep the numeric thresholds but display labels with $). If your API
      // uses another currency, convert to USD (or the bucket currency) first.
      if (typeof price !== "number" || !Number.isFinite(price))
        return priceRangesFinal[0];
      if (price < thresholds[1]) return priceRangesFinal[0];
      if (price >= thresholds[1] && price < thresholds[2])
        return priceRangesFinal[1];
      if (price >= thresholds[2] && price < thresholds[3])
        return priceRangesFinal[2];
      if (price >= thresholds[3] && price < thresholds[4])
        return priceRangesFinal[3];
      return priceRangesFinal[4];
    };

    return {
      brands: Array.from(brandsSet).sort(),
      colors: Array.from(colorsSet).sort(),
      priceRanges: priceRangesFinal,
      getRange,
    };
  }, [sourceProducts]);

  // Note: getDerivedPriceRange moved inside derivedFilters useMemo to keep dependencies stable

  const isAnyFilterActive =
    filters.categories.length +
    filters.brands.length +
    filters.priceRanges.length +
    filters.sizes.length +
    filters.colors.length >
    0;

  // Prevent background scroll when mobile filter drawer is open
  useEffect(() => {
    if (isMobileFilterOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isMobileFilterOpen]);

  const handleFilterChange = (
    filterType: keyof FilterState,
    value: string,
    checked: boolean
  ) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: checked
        ? [...prev[filterType], value]
        : prev[filterType].filter((item) => item !== value),
    }));

    // Reset pagination when filter changes
    setCurrentPage(1);
    // Scroll to top when filter changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetching) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearAll = () => {
    setFilters({ ...defaultFilters });
    setCurrentPage(1);
  };

  const handleAddToCart = (product: Product, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const cartItem = {
      productId: String(product.id),
      productName: product.name,
      productImage: product.image,
      unitPrice: product.price,
      quantity: 1,
      color: product.colors[0] || 'Default',
      size: product.size[0] || 'M',
    }

    dispatch(addToCart(cartItem))
    toast.success("Added to cart successfully!")

    // Track add to cart
    trackAddToCart({
      item_id: String(product.id),
      item_name: product.name,
      price: product.price,
      quantity: 1,
      item_category: product.category,
    })
  }

  const isAddedToCart = (productId: string | number) => {
    const productIdStr = String(productId)
    return cartItems.some((item) => item.productId === productIdStr)
  }

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // removed old getPriceRange in favor of derivedFilters.getRange

  const filteredProducts = useMemo(() => {
    return sourceProducts.filter((product) => {
      // categories: tolerant match (product.category may be a name or id; selected values are ids)
      if (filters.categories.length > 0) {
        const candidates = new Set<string>();
        if (product.category) candidates.add(product.category);
        const mapped = categoryNameToId[product.category];
        if (mapped) candidates.add(mapped);

        const matchesCategory = filters.categories.some((sel) =>
          candidates.has(sel)
        );
        if (!matchesCategory) return false;
      }

      if (filters.brands.length > 0 && !filters.brands.includes(product.brand))
        return false;
      if (
        filters.priceRanges.length > 0 &&
        !filters.priceRanges.includes(derivedFilters.getRange(product.price))
      )
        return false;
      if (
        filters.sizes.length > 0 &&
        !filters.sizes.some((s) => product.size.includes(s))
      )
        return false;
      if (
        filters.colors.length > 0 &&
        !filters.colors.some((c) => product.colors.includes(c))
      )
        return false;
      return true;
    });
  }, [filters, sourceProducts, categoryNameToId, derivedFilters]);

  // Track view_item_list when products change
  const hasTrackedItemList = useRef(false);

  useEffect(() => {
    if (filteredProducts.length > 0 && !hasTrackedItemList.current) {
      hasTrackedItemList.current = true;
      trackViewItemList(
        filteredProducts.slice(0, 10).map(p => ({
          item_id: String(p.id),
          item_name: p.name,
          price: p.price,
        })),
        searchQuery ? `Search: ${searchQuery}` : 'Product Listing'
      );
    }
  }, [filteredProducts, searchQuery]);

  const FilterSection = ({
    title,
    items,
    filterKey,
  }: {
    title: string;
    items: string[];
    filterKey: keyof FilterState;
  }) => (
    <div className="mb-6">
      <button
        type="button"
        className="flex w-full items-center justify-between mb-3"
        onClick={() => toggleSection(filterKey)}
        aria-expanded={expandedSections[filterKey]}
      >
        <h3 className="font-medium text-sm">{title}</h3>
        {expandedSections[filterKey] ? (
          <ChevronUp className="h-4 w-4 text-gray-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-gray-400" />
        )}
      </button>

      {expandedSections[filterKey] && (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item} className="flex items-center gap-2">
              <Checkbox
                id={`${filterKey}-${item}`}
                checked={filters[filterKey].includes(item)}
                onCheckedChange={(checked) =>
                  handleFilterChange(filterKey, item, checked as boolean)
                }
                className="h-4 w-4"
              />
              <label
                htmlFor={`${filterKey}-${item}`}
                className="text-sm text-gray-700 cursor-pointer"
              >
                {item}
              </label>
            </div>
          ))}
          <button
            className="text-sm text-blue-600 hover:underline mt-2"
            type="button"
          >
            + More
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-screen-2xl w-full px-4 sm:px-6 lg:px-8 py-6">
        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#795548] focus:border-transparent"
            />
          </div>
        </div>

        {/* Top row (mobile: stacked) */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <p className="text-sm text-gray-600">
            Showing{" "}
            <span className="font-medium">{filteredProducts.length}</span> of{" "}
            <span className="font-medium">{totalItems}</span> products
          </p>

          <div className="flex gap-2">
            {isAnyFilterActive && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAll}
                className="text-sm"
              >
                Clear all
              </Button>
            )}
            <Button
              onClick={() => setIsMobileFilterOpen(true)}
              variant="outline"
              className="flex items-center gap-2 w-full justify-center sm:w-auto lg:hidden"
            >
              <Filter className="h-4 w-4" />
              Filters{" "}
              {isAnyFilterActive
                ? `(${filters.categories.length +
                filters.brands.length +
                filters.priceRanges.length +
                filters.sizes.length +
                filters.colors.length
                })`
                : ""}
            </Button>
          </div>
        </div>

        <div className="flex gap-6 lg:gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:w-72 shrink-0">
            <div className="sticky top-24 bg-white rounded-lg p-6 border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Filters</h2>
                {isAnyFilterActive && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAll}
                    className="text-xs"
                  >
                    Clear all
                  </Button>
                )}
              </div>

              {/* Category: use API-driven items (label + stable id) */}
              <div className="mb-6">
                <button
                  type="button"
                  className="flex w-full items-center justify-between mb-3"
                  onClick={() => toggleSection("categories")}
                  aria-expanded={expandedSections.categories}
                >
                  <h3 className="font-medium text-sm">Category</h3>
                  {expandedSections.categories ? (
                    <ChevronUp className="h-4 w-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  )}
                </button>

                {expandedSections.categories && (
                  <div className="space-y-2">
                    {categoryFilterItems.map((item, index) => {
                      const id = item.id ?? String(item);
                      const label = item.label ?? String(item);
                      return (
                        <div key={`desktop-${id}-${index}`} className="flex items-center gap-2">
                          <Checkbox
                            id={`categories-${id}`}
                            checked={filters.categories.includes(id)}
                            onCheckedChange={(checked) =>
                              handleFilterChange(
                                "categories",
                                id,
                                checked as boolean
                              )
                            }
                            className="h-4 w-4"
                          />
                          <label
                            htmlFor={`categories-${id}`}
                            className="text-sm text-gray-700 cursor-pointer"
                          >
                            {label}
                          </label>
                        </div>
                      );
                    })}
                    <button
                      className="text-sm text-blue-600 hover:underline mt-2"
                      type="button"
                    >
                      + More
                    </button>
                  </div>
                )}
              </div>
              <FilterSection
                title="Brands"
                items={
                  derivedFilters.brands.length
                    ? derivedFilters.brands
                    : filterOptions.brands
                }
                filterKey="brands"
              />
              <FilterSection
                title="Price"
                items={derivedFilters.priceRanges}
                filterKey="priceRanges"
              />
              {/* Size Filter - Commented for future use */}
              {/* <FilterSection
                title="Size"
                items={filterOptions.sizes}
                filterKey="sizes"
              /> */}
              <FilterSection
                title="Colors"
                items={
                  derivedFilters.colors.length
                    ? derivedFilters.colors
                    : filterOptions.colors
                }
                filterKey="colors"
              />
            </div>
          </aside>

          {/* Product Grid: 1 → 2 → 3 columns */}
          <main className="flex-1">
            {apiIsLoading ? (
              <div className="bg-white border rounded-lg p-8 text-center">
                Loading products...
              </div>
            ) : apiIsError ? (
              <div className="bg-white border rounded-lg p-8 text-center">
                Failed to load products.
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white border rounded-lg p-8 text-center">
                <p className="text-sm text-gray-600">
                  {searchQuery ? `No products found for "${searchQuery}"` : "No products match your filters."}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                  {filteredProducts.map((product) => {
                    const transformedProduct = {
                      _id: String(product.id),
                      name: product.name,
                      image: product.image,
                      price: product.price,
                      mrp: product.originalPrice || product.price,
                      label: product.brand,
                    };
                    return (
                      <ProductCard key={product.id} product={transformedProduct} />
                    );
                  })}
                </div>

                {/* Load More Button */}
                {hasNextPage && (
                  <div className="flex justify-center mt-8">
                    <Button
                      onClick={handleLoadMore}
                      disabled={isFetching}
                      className="px-8 py-2 bg-[#795548] hover:bg-[#6d4c41] text-white"
                    >
                      {isFetching ? "Loading..." : "Load More Products"}
                    </Button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <>
          {/* Backdrop */}
          <button
            aria-label="Close filters"
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setIsMobileFilterOpen(false)}
          />
          {/* Panel */}
          <div
            className="fixed inset-y-0 left-0 w-full max-w-xs bg-white z-50 p-6 border-r shadow-lg lg:hidden
                       animate-in slide-in-from-left duration-200"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Filters</h2>
              <div className="flex items-center gap-2">
                {isAnyFilterActive && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAll}
                    className="text-xs"
                  >
                    Clear
                  </Button>
                )}
                <Button
                  onClick={() => setIsMobileFilterOpen(false)}
                  variant="ghost"
                  size="icon"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <div className="overflow-y-auto h-[calc(100vh-7.5rem)] pr-2">
              {/* Mobile Category filter */}
              <div className="mb-6">
                <button
                  type="button"
                  className="flex w-full items-center justify-between mb-3"
                  onClick={() => toggleSection("categories")}
                  aria-expanded={expandedSections.categories}
                >
                  <h3 className="font-medium text-sm">Category</h3>
                  {expandedSections.categories ? (
                    <ChevronUp className="h-4 w-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  )}
                </button>

                {expandedSections.categories && (
                  <div className="space-y-2">
                    {categoryFilterItems.map((item, index) => {
                      const id = item.id ?? String(item);
                      const label = item.label ?? String(item);
                      return (
                        <div key={`mobile-${id}-${index}`} className="flex items-center gap-2">
                          <Checkbox
                            id={`categories-mobile-${id}`}
                            checked={filters.categories.includes(id)}
                            onCheckedChange={(checked) =>
                              handleFilterChange(
                                "categories",
                                id,
                                checked as boolean
                              )
                            }
                            className="h-4 w-4"
                          />
                          <label
                            htmlFor={`categories-mobile-${id}`}
                            className="text-sm text-gray-700 cursor-pointer"
                          >
                            {label}
                          </label>
                        </div>
                      );
                    })}
                    <button
                      className="text-sm text-blue-600 hover:underline mt-2"
                      type="button"
                    >
                      + More
                    </button>
                  </div>
                )}
              </div>
              <FilterSection
                title="Brands"
                items={
                  derivedFilters.brands.length
                    ? derivedFilters.brands
                    : filterOptions.brands
                }
                filterKey="brands"
              />
              <FilterSection
                title="Price"
                items={derivedFilters.priceRanges}
                filterKey="priceRanges"
              />
              {/* Size Filter - Commented for future use */}
              {/* <FilterSection
                title="Size"
                items={filterOptions.sizes}
                filterKey="sizes"
              /> */}
              <FilterSection
                title="Colors"
                items={
                  derivedFilters.colors.length
                    ? derivedFilters.colors
                    : filterOptions.colors
                }
                filterKey="colors"
              />
            </div>

            <div className="mt-4">
              <Button
                className="w-full"
                onClick={() => setIsMobileFilterOpen(false)}
              >
                Apply Filters
              </Button>
            </div>
          </div>
        </>
      )}

      <MobileBottomNav />
    </div>
  );
}
