"use client";

import { useMemo, useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useGetAllShopsQuery } from "@/redux/featured/shop/shopApi";
import Link from "next/link";
import Image from "next/image";
import {
  Filter,
  X,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  LayoutGrid,
  List,
  Check,
  Tag,
  Star,
  Sparkles,
  Flame,
  Award,
  BadgePercent,
  Home,
  ChevronRight,
  PackageX,
  CheckCircle2,
} from "lucide-react";
import { useGetAllProductsQuery } from "@/redux/featured/product/productApi";
import { useGetAllCategoryQuery } from "@/redux/featured/category/categoryApi";
import { useGetAllBrandsQuery } from "@/redux/featured/brand/brandApi";
import ProductCard from "@/components/product/ProductCard";
import Pagination from "./Pagination";

// ─── Price Quick Presets ──────────────────────────────────────────────────────
const PRICE_PRESETS = [
  { label: "All Prices", min: 0, max: Infinity },
  { label: "Under ৳500", min: 0, max: 500 },
  { label: "৳500 – ৳1,500", min: 500, max: 1500 },
  { label: "৳1,500 – ৳3,000", min: 1500, max: 3000 },
  { label: "৳3,000 – ৳5,000", min: 3000, max: 5000 },
  { label: "Above ৳5,000", min: 5000, max: Infinity },
];

// ─── Discount Percentage Presets ──────────────────────────────────────────────
const DISCOUNT_PRESETS = [
  { label: "All Discounts", value: 0 },
  { label: "10% Off or more", value: 10 },
  { label: "20% Off or more", value: 20 },
  { label: "30% Off or more", value: 30 },
  { label: "50% Off or more (Mega Deal)", value: 50 },
];

// ─── Sort Options ─────────────────────────────────────────────────────────────
const SORT_OPTIONS = [
  { value: "default", label: "Default Sorting" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest Arrivals" },
  { value: "discount", label: "Biggest Discount" },
  { value: "rating", label: "Customer Rating" },
];

function ProductListingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get("category")?.toLowerCase() || "";
  const shopIdFromUrl = searchParams.get("shopId") || "";
  const shopNameFromUrl = searchParams.get("shopName") || "";
  const isApplyingCategoryFromUrl = useRef(false);

  // ─── Data Fetching ──────────────────────────────────────────────────────────
  const { data: rawProducts, isLoading: isProductsLoading } = useGetAllProductsQuery();
  const { data: rawCategories, isLoading: isCategoriesLoading } = useGetAllCategoryQuery();
  const { data: rawBrands, isLoading: isBrandsLoading } = useGetAllBrandsQuery();
  const { data: rawShops } = useGetAllShopsQuery(undefined);
  const shopsList = Array.isArray(rawShops?.data) ? rawShops.data : Array.isArray(rawShops) ? rawShops : [];
  const matchedShop = shopIdFromUrl ? shopsList.find((s: any) => String(s._id) === String(shopIdFromUrl)) : null;
  const resolvedShopName = shopNameFromUrl || matchedShop?.basicInfo?.name || "";

  // ─── Filter State Management ────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [categorySearch, setCategorySearch] = useState("");
  const [brandSearch, setBrandSearch] = useState("");

  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    searchParams.get("category") ? [searchParams.get("category")!.toLowerCase()] : []
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    searchParams.get("brand") ? [searchParams.get("brand")!.toLowerCase()] : []
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    searchParams.get("tag") ? [searchParams.get("tag")!.toLowerCase()] : []
  );

  // Deal & Special Offer Filters
  const [onlyDeals, setOnlyDeals] = useState(searchParams.get("deal") === "true");
  const [onlyFeatured, setOnlyFeatured] = useState(searchParams.get("featured") === "true");
  const [onlyTopProducts, setOnlyTopProducts] = useState(searchParams.get("top") === "true");
  const [minDiscount, setMinDiscount] = useState<number>(
    Number(searchParams.get("minDiscount")) || 0
  );

  // Price & Stock Filters
  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({
    min: Number(searchParams.get("minPrice")) || 0,
    max: Number(searchParams.get("maxPrice")) || 100000,
  });
  const [selectedPreset, setSelectedPreset] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState<number>(0);

  // Sort & Display
  const [sortBy, setSortBy] = useState<string>(searchParams.get("sort") || "default");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 16;
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Accordion Sections State
  const [expandedSections, setExpandedSections] = useState({
    deals: true,
    categories: true,
    price: true,
    brands: true,
    tags: false,
    rating: true,
  });

  // A category may be chosen from the header while this page is already open.
  // Keep the filter state aligned with the new URL in that case.
  useEffect(() => {
    isApplyingCategoryFromUrl.current = true;
    setSelectedCategories(categoryFromUrl ? [categoryFromUrl] : []);
  }, [categoryFromUrl]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // ─── Sync URL Query Params ──────────────────────────────────────────────────
  useEffect(() => {
    if (isApplyingCategoryFromUrl.current) {
      isApplyingCategoryFromUrl.current = false;
      return;
    }

    const params = new URLSearchParams();
    if (shopIdFromUrl) params.set("shopId", shopIdFromUrl);
    if (shopNameFromUrl) params.set("shopName", shopNameFromUrl);
    if (searchQuery) params.set("search", searchQuery);
    if (selectedCategories.length === 1) params.set("category", selectedCategories[0]);
    if (selectedBrands.length === 1) params.set("brand", selectedBrands[0]);
    if (selectedTags.length === 1) params.set("tag", selectedTags[0]);
    if (onlyDeals) params.set("deal", "true");
    if (onlyFeatured) params.set("featured", "true");
    if (onlyTopProducts) params.set("top", "true");
    if (minDiscount > 0) params.set("minDiscount", minDiscount.toString());
    if (priceRange.min > 0) params.set("minPrice", priceRange.min.toString());
    if (priceRange.max < 100000) params.set("maxPrice", priceRange.max.toString());
    if (sortBy !== "default") params.set("sort", sortBy);

    const queryString = params.toString();
    const newUrl = queryString ? `/product-listing?${queryString}` : `/product-listing`;
    router.replace(newUrl, { scroll: false });
  }, [
    searchQuery,
    selectedCategories,
    selectedBrands,
    selectedTags,
    onlyDeals,
    onlyFeatured,
    onlyTopProducts,
    minDiscount,
    priceRange,
    sortBy,
    router,
  ]);

  // ─── Normalize Products Helper ──────────────────────────────────────────────
  const normalizedProducts = useMemo(() => {
    if (!Array.isArray(rawProducts)) return [];
    return rawProducts.map((p: any) => {
      const id = String(p._id || p.id || "");
      const name = p.description?.name || p.name || p.title || "Product";
      const image =
        p.featuredImg ||
        (Array.isArray(p.gallery) && p.gallery[0]) ||
        p.image ||
        "/placeholder.png";

      const salePrice = Number(p.productInfo?.salePrice ?? p.price ?? 0);
      const regularPrice = Number(p.productInfo?.price ?? p.mrp ?? salePrice);
      const price = salePrice > 0 ? salePrice : regularPrice;
      const mrp = regularPrice > 0 ? regularPrice : price;
      const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
      const rating = Number(p.rating ?? 5);

      // Collect category tokens
      const categoryTokens: string[] = [];
      if (p.brandAndCategories?.categories) {
        p.brandAndCategories.categories.forEach((cat: any) => {
          if (typeof cat === "string") categoryTokens.push(cat.toLowerCase().trim());
          if (typeof cat === "object") {
            if (cat._id) categoryTokens.push(String(cat._id).toLowerCase());
            if (cat.name) categoryTokens.push(String(cat.name).toLowerCase().trim());
            if (cat.slug) categoryTokens.push(String(cat.slug).toLowerCase().trim());
          }
        });
      }
      if (p.categories && Array.isArray(p.categories)) {
        p.categories.forEach((c: any) => {
          if (typeof c === "string") categoryTokens.push(c.toLowerCase().trim());
        });
      }

      // Collect Tags
      const tags: string[] = [];
      if (p.brandAndCategories?.tags && Array.isArray(p.brandAndCategories.tags)) {
        p.brandAndCategories.tags.forEach((t: any) => {
          const tName = typeof t === "string" ? t : t?.name;
          if (tName && typeof tName === "string" && tName.trim()) {
            tags.push(tName.trim().toLowerCase());
          }
        });
      }

      // Brand token
      const brandRaw = p.brandAndCategories?.brand;
      const brandName = typeof brandRaw === "string" ? brandRaw : brandRaw?.name || "";

      // Flags
      const isFeatured = Boolean(p.isFeatured);
      const isTopProduct = Boolean(p.isTopProduct);
      const isDeal = Boolean(p.isDeal || p.isFlashDeal || discount > 0);

      return {
        raw: p,
        id,
        name,
        image,
        price,
        mrp,
        discount,
        rating,
        brand: brandName,
        tags,
        categoryTokens,
        isFeatured,
        isTopProduct,
        isDeal,
        inStock: p.productInfo?.quantity !== 0 && p.stock !== 0,
        createdAt: p.createdAt ? new Date(p.createdAt).getTime() : 0,
      };
    });
  }, [rawProducts]);

  // ─── Process Categories from API + Counts ───────────────────────────────────
  const categoriesList = useMemo(() => {
    if (!Array.isArray(rawCategories)) return [];
    return rawCategories.map((c: any) => {
      const id = String(c._id || c.id || c.slug || "");
      const name = String(c.name || c.label || "Category");
      const slug = String(c.slug || name.toLowerCase().replace(/\s+/g, "-"));
      const count = normalizedProducts.filter((p) =>
        p.categoryTokens.includes(slug.toLowerCase()) ||
        p.categoryTokens.includes(id.toLowerCase()) ||
        p.categoryTokens.includes(name.toLowerCase())
      ).length;
      return { id, name, slug, count };
    });
  }, [rawCategories, normalizedProducts]);

  const selectedCategoryName = useMemo(() => {
    if (selectedCategories.length !== 1 || !Array.isArray(rawCategories)) {
      return null;
    }

    const selectedCategory = selectedCategories[0];
    const category = rawCategories.find((item) => {
      const id = String(item._id || item.id || "").toLowerCase();
      const slug = String(item.slug || "").toLowerCase();
      const name = String(item.name || item.label || "").toLowerCase();
      return [id, slug, name].includes(selectedCategory);
    });

    return category ? String(category.name || category.label || "Category") : null;
  }, [rawCategories, selectedCategories]);

  // ─── Process Brands from API / Products + Counts ────────────────────────────
  const brandsList = useMemo(() => {
    const list: Array<{ id: string; name: string; count: number }> = [];

    if (Array.isArray(rawBrands) && rawBrands.length > 0) {
      rawBrands.forEach((b: any) => {
        const id = String(b._id || b.id || b.slug || "");
        const name = String(b.name || b.label || "Brand");
        const count = normalizedProducts.filter(
          (p) => p.brand.toLowerCase() === name.toLowerCase()
        ).length;
        list.push({ id, name, count });
      });
    } else {
      const brandMap = new Map<string, number>();
      normalizedProducts.forEach((p) => {
        if (p.brand && p.brand.trim()) {
          const b = p.brand.trim();
          brandMap.set(b, (brandMap.get(b) || 0) + 1);
        }
      });
      brandMap.forEach((count, name) => {
        list.push({ id: name.toLowerCase(), name, count });
      });
    }

    return list;
  }, [rawBrands, normalizedProducts]);

  // ─── Process Available Tags ─────────────────────────────────────────────────
  const allTagsList = useMemo(() => {
    const set = new Set<string>();
    normalizedProducts.forEach((p) => {
      p.tags.forEach((t) => set.add(t));
    });
    return Array.from(set);
  }, [normalizedProducts]);

  // ─── Filter & Search Logic ──────────────────────────────────────────────────
  const filteredProducts = useMemo(() => {
    let result = [...normalizedProducts];

    // 0. Shop Filter from URL
    if (shopIdFromUrl) {
      result = result.filter((p: any) => {
        const raw = (rawProducts as any[])?.find((rp: any) => rp._id === p.id);
        const sId = raw?.shopId?._id || raw?.shopId || "";
        return String(sId) === String(shopIdFromUrl);
      });
    }

    // 1. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryTokens.some((tok) => tok.includes(q)) ||
          p.tags.some((tok) => tok.includes(q))
      );
    }

    // 2. Deals / Flash Deals
    if (onlyDeals) {
      result = result.filter((p) => p.isDeal);
    }

    // 3. Featured Only
    if (onlyFeatured) {
      result = result.filter((p) => p.isFeatured);
    }

    // 4. Top Best Sellers
    if (onlyTopProducts) {
      result = result.filter((p) => p.isTopProduct || p.rating >= 4.5);
    }

    // 5. Min Discount %
    if (minDiscount > 0) {
      result = result.filter((p) => p.discount >= minDiscount);
    }

    // 6. Category Filter
    if (selectedCategories.length > 0) {
      result = result.filter((p) =>
        selectedCategories.some((selectedCat) =>
          p.categoryTokens.includes(selectedCat.toLowerCase())
        )
      );
    }

    // 7. Brand Filter
    if (selectedBrands.length > 0) {
      result = result.filter((p) =>
        selectedBrands.some(
          (b) => p.brand.toLowerCase() === b.toLowerCase()
        )
      );
    }

    // 8. Tag Filter
    if (selectedTags.length > 0) {
      result = result.filter((p) =>
        selectedTags.some((t) => p.tags.includes(t.toLowerCase()))
      );
    }

    // 9. Price Range
    result = result.filter(
      (p) => p.price >= priceRange.min && p.price <= priceRange.max
    );

    // 10. In Stock Only
    if (inStockOnly) {
      result = result.filter((p) => p.inStock);
    }

    // 11. Rating Filter
    if (minRating > 0) {
      result = result.filter((p) => p.rating >= minRating);
    }

    // 12. Sorting
    switch (sortBy) {
      case "price_asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        result.sort((a, b) => b.createdAt - a.createdAt);
        break;
      case "discount":
        result.sort((a, b) => b.discount - a.discount);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return result;
  }, [
    normalizedProducts,
    searchQuery,
    onlyDeals,
    onlyFeatured,
    onlyTopProducts,
    minDiscount,
    selectedCategories,
    selectedBrands,
    selectedTags,
    priceRange,
    inStockOnly,
    minRating,
    sortBy,
  ]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    onlyDeals,
    onlyFeatured,
    onlyTopProducts,
    minDiscount,
    selectedCategories,
    selectedBrands,
    selectedTags,
    priceRange,
    inStockOnly,
    minRating,
    sortBy,
  ]);

  // ─── Pagination Calculations ────────────────────────────────────────────────
  const totalItems = filteredProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // ─── Filter Toggle Handlers ─────────────────────────────────────────────────
  const handleCategoryToggle = (token: string) => {
    const t = token.toLowerCase();
    setSelectedCategories((prev) =>
      prev.includes(t) ? prev.filter((c) => c !== t) : [...prev, t]
    );
  };

  const handleBrandToggle = (brandName: string) => {
    const b = brandName.toLowerCase();
    setSelectedBrands((prev) =>
      prev.includes(b) ? prev.filter((item) => item !== b) : [...prev, b]
    );
  };

  const handleTagToggle = (tag: string) => {
    const t = tag.toLowerCase();
    setSelectedTags((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const handlePresetSelect = (index: number) => {
    setSelectedPreset(index);
    const preset = PRICE_PRESETS[index];
    setPriceRange({ min: preset.min, max: preset.max === Infinity ? 100000 : preset.max });
  };

  const handleClearAllFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSelectedTags([]);
    setOnlyDeals(false);
    setOnlyFeatured(false);
    setOnlyTopProducts(false);
    setMinDiscount(0);
    setPriceRange({ min: 0, max: 100000 });
    setSelectedPreset(0);
    setInStockOnly(false);
    setMinRating(0);
    setSortBy("default");
    setCurrentPage(1);
  };

  const activeFiltersCount =
    (searchQuery ? 1 : 0) +
    selectedCategories.length +
    selectedBrands.length +
    selectedTags.length +
    (onlyDeals ? 1 : 0) +
    (onlyFeatured ? 1 : 0) +
    (onlyTopProducts ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0) +
    (selectedPreset !== 0 || priceRange.min > 0 || priceRange.max < 100000 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (minRating > 0 ? 1 : 0);

  // Filtered lists by inner search
  const visibleCategories = useMemo(() => {
    if (!categorySearch.trim()) return categoriesList;
    return categoriesList.filter((c) =>
      c.name.toLowerCase().includes(categorySearch.toLowerCase())
    );
  }, [categoriesList, categorySearch]);

  const visibleBrands = useMemo(() => {
    if (!brandSearch.trim()) return brandsList;
    return brandsList.filter((b) =>
      b.name.toLowerCase().includes(brandSearch.toLowerCase())
    );
  }, [brandsList, brandSearch]);

  // ─── Sidebar Filter Component ───────────────────────────────────────────────
  const FilterContent = (
    <div className="space-y-6 select-none">
      {/* Search Filter input */}
      <div className="relative">
        <input
          type="text"
          placeholder="Filter by keyword..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:border-[#eb1c24] focus:bg-white transition-all"
        />
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* ── 1. DEALS & SPECIAL OFFERS SECTION (NEW) ── */}
      <div className="border-b border-gray-100 pb-5">
        <button
          onClick={() => toggleSection("deals")}
          className="w-full flex items-center justify-between text-sm font-bold text-gray-900 mb-3 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#eb1c24]" />
            Deals & Offers
          </span>
          {expandedSections.deals ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </button>

        {expandedSections.deals && (
          <div className="space-y-2.5">
            {/* Flash Deals / Today's Deals */}
            <label
              onClick={() => setOnlyDeals((prev) => !prev)}
              className={`flex items-center justify-between p-2.5 rounded-md border text-xs sm:text-sm cursor-pointer transition-all ${
                onlyDeals
                  ? "border-red-300 bg-red-50 text-[#eb1c24] font-bold shadow-xs"
                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-2">
                <Flame className={`w-4 h-4 ${onlyDeals ? "text-[#eb1c24]" : "text-amber-500"}`} />
                <span>Flash & Daily Deals</span>
              </div>
              <div
                className={`w-4 h-4 rounded border flex items-center justify-center ${
                  onlyDeals ? "bg-[#eb1c24] border-[#eb1c24] text-white" : "border-gray-300 bg-white"
                }`}
              >
                {onlyDeals && <Check className="w-3 h-3 stroke-[3]" />}
              </div>
            </label>

            {/* Featured Items */}
            <label
              onClick={() => setOnlyFeatured((prev) => !prev)}
              className={`flex items-center justify-between p-2.5 rounded-md border text-xs sm:text-sm cursor-pointer transition-all ${
                onlyFeatured
                  ? "border-amber-300 bg-amber-50 text-amber-900 font-bold shadow-xs"
                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-2">
                <Sparkles className={`w-4 h-4 ${onlyFeatured ? "text-amber-600" : "text-gray-400"}`} />
                <span>Featured Products</span>
              </div>
              <div
                className={`w-4 h-4 rounded border flex items-center justify-center ${
                  onlyFeatured ? "bg-amber-600 border-amber-600 text-white" : "border-gray-300 bg-white"
                }`}
              >
                {onlyFeatured && <Check className="w-3 h-3 stroke-[3]" />}
              </div>
            </label>

            {/* Best Sellers */}
            <label
              onClick={() => setOnlyTopProducts((prev) => !prev)}
              className={`flex items-center justify-between p-2.5 rounded-md border text-xs sm:text-sm cursor-pointer transition-all ${
                onlyTopProducts
                  ? "border-purple-300 bg-purple-50 text-purple-900 font-bold shadow-xs"
                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-2">
                <Award className={`w-4 h-4 ${onlyTopProducts ? "text-purple-600" : "text-gray-400"}`} />
                <span>Top Best Sellers</span>
              </div>
              <div
                className={`w-4 h-4 rounded border flex items-center justify-center ${
                  onlyTopProducts ? "bg-purple-600 border-purple-600 text-white" : "border-gray-300 bg-white"
                }`}
              >
                {onlyTopProducts && <Check className="w-3 h-3 stroke-[3]" />}
              </div>
            </label>

            {/* Minimum Discount % Dropdown / Presets */}
            <div className="pt-2">
              <span className="text-xs font-semibold text-gray-600 flex items-center gap-1.5 mb-1.5">
                <BadgePercent className="w-3.5 h-3.5 text-[#eb1c24]" />
                Discount Percentage
              </span>
              <div className="grid grid-cols-1 gap-1">
                {DISCOUNT_PRESETS.map((disc) => {
                  const isSelected = minDiscount === disc.value;
                  return (
                    <button
                      key={disc.value}
                      onClick={() => setMinDiscount(disc.value)}
                      className={`w-full flex items-center justify-between py-1.5 px-2 rounded text-xs transition-colors cursor-pointer text-left ${
                        isSelected
                          ? "bg-red-50 text-[#eb1c24] font-bold"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <span>{disc.label}</span>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#eb1c24]" />}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        )}
      </div>

      {/* ── 2. CATEGORIES ACCORDION ── */}
      <div className="border-b border-gray-100 pb-5">
        <button
          onClick={() => toggleSection("categories")}
          className="w-full flex items-center justify-between text-sm font-bold text-gray-900 mb-3 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#eb1c24]" />
            Categories ({categoriesList.length})
          </span>
          {expandedSections.categories ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </button>

        {expandedSections.categories && (
          <div className="space-y-2">
            {categoriesList.length > 5 && (
              <input
                type="text"
                placeholder="Search category..."
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                className="w-full px-2.5 py-1 text-xs bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-[#eb1c24]"
              />
            )}

            <div className="space-y-1 max-h-56 overflow-y-auto no-scrollbar pr-1">
              {isCategoriesLoading ? (
                <div className="space-y-2 py-1">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-5 bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : visibleCategories.length === 0 ? (
                <p className="text-xs text-gray-400 py-1">No categories match</p>
              ) : (
                visibleCategories.map((cat) => {
                  const isSelected =
                    selectedCategories.includes(cat.slug.toLowerCase()) ||
                    selectedCategories.includes(cat.id.toLowerCase()) ||
                    selectedCategories.includes(cat.name.toLowerCase());

                  return (
                    <label
                      key={cat.id}
                      onClick={() => handleCategoryToggle(cat.slug || cat.name)}
                      className={`flex items-center justify-between py-1.5 px-2 rounded-md text-xs sm:text-sm cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-red-50 text-[#eb1c24] font-semibold"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-colors ${
                            isSelected
                              ? "bg-[#eb1c24] border-[#eb1c24] text-white"
                              : "border-gray-300 bg-white"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="capitalize truncate">{cat.name}</span>
                      </div>
                      {cat.count > 0 && (
                        <span className="text-[11px] text-gray-400 font-medium ml-2 shrink-0">
                          {cat.count}
                        </span>
                      )}
                    </label>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── 3. PRICE RANGE ACCORDION ── */}
      <div className="border-b border-gray-100 pb-5">
        <button
          onClick={() => toggleSection("price")}
          className="w-full flex items-center justify-between text-sm font-bold text-gray-900 mb-3 cursor-pointer"
        >
          <span>Price Range (৳)</span>
          {expandedSections.price ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </button>

        {expandedSections.price && (
          <div className="space-y-3">
            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {PRICE_PRESETS.map((preset, idx) => (
                <button
                  key={preset.label}
                  onClick={() => handlePresetSelect(idx)}
                  className={`text-[11px] font-medium px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                    selectedPreset === idx
                      ? "bg-[#eb1c24] text-white border-[#eb1c24]"
                      : "bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Custom Min / Max Inputs */}
            <div className="flex items-center gap-2 pt-1">
              <div className="flex-1">
                <span className="text-[10px] text-gray-400 font-semibold uppercase">Min</span>
                <input
                  type="number"
                  min={0}
                  value={priceRange.min}
                  onChange={(e) => {
                    setSelectedPreset(-1);
                    setPriceRange((prev) => ({ ...prev, min: Number(e.target.value) || 0 }));
                  }}
                  className="w-full px-2 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-[#eb1c24]"
                />
              </div>
              <span className="text-gray-400 mt-4">-</span>
              <div className="flex-1">
                <span className="text-[10px] text-gray-400 font-semibold uppercase">Max</span>
                <input
                  type="number"
                  min={0}
                  value={priceRange.max === 100000 ? "" : priceRange.max}
                  placeholder="100000"
                  onChange={(e) => {
                    setSelectedPreset(-1);
                    setPriceRange((prev) => ({
                      ...prev,
                      max: Number(e.target.value) || 100000,
                    }));
                  }}
                  className="w-full px-2 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-[#eb1c24]"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── 4. BRANDS ACCORDION ── */}
      {brandsList.length > 0 && (
        <div className="border-b border-gray-100 pb-5">
          <button
            onClick={() => toggleSection("brands")}
            className="w-full flex items-center justify-between text-sm font-bold text-gray-900 mb-3 cursor-pointer"
          >
            <span>Brands ({brandsList.length})</span>
            {expandedSections.brands ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </button>

          {expandedSections.brands && (
            <div className="space-y-2">
              {brandsList.length > 5 && (
                <input
                  type="text"
                  placeholder="Search brand..."
                  value={brandSearch}
                  onChange={(e) => setBrandSearch(e.target.value)}
                  className="w-full px-2.5 py-1 text-xs bg-gray-50 border border-gray-200 rounded focus:outline-none focus:border-[#eb1c24]"
                />
              )}

              <div className="space-y-1 max-h-48 overflow-y-auto no-scrollbar pr-1">
                {visibleBrands.map((brand) => {
                  const isSelected = selectedBrands.includes(brand.name.toLowerCase());
                  return (
                    <label
                      key={brand.id}
                      onClick={() => handleBrandToggle(brand.name)}
                      className={`flex items-center justify-between py-1.5 px-2 rounded-md text-xs sm:text-sm cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-red-50 text-[#eb1c24] font-semibold"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-colors ${
                            isSelected
                              ? "bg-[#eb1c24] border-[#eb1c24] text-white"
                              : "border-gray-300 bg-white"
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="truncate">{brand.name}</span>
                      </div>
                      {brand.count > 0 && (
                        <span className="text-[11px] text-gray-400 font-medium ml-2 shrink-0">
                          {brand.count}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── 5. TAGS ACCORDION (If Available) ── */}
      {allTagsList.length > 0 && (
        <div className="border-b border-gray-100 pb-5">
          <button
            onClick={() => toggleSection("tags")}
            className="w-full flex items-center justify-between text-sm font-bold text-gray-900 mb-3 cursor-pointer"
          >
            <span>Product Tags</span>
            {expandedSections.tags ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </button>

          {expandedSections.tags && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {allTagsList.map((tag) => {
                const isSelected = selectedTags.includes(tag.toLowerCase());
                return (
                  <button
                    key={tag}
                    onClick={() => handleTagToggle(tag)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer capitalize ${
                      isSelected
                        ? "bg-[#eb1c24] text-white border-[#eb1c24] font-bold"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── 6. STOCK & AVAILABILITY ── */}
      <div className="border-b border-gray-100 pb-5 space-y-2">
        <span className="text-sm font-bold text-gray-900 block mb-1">Availability</span>
        <label
          onClick={() => setInStockOnly((prev) => !prev)}
          className={`flex items-center justify-between p-2 rounded-md border text-xs sm:text-sm cursor-pointer transition-all ${
            inStockOnly
              ? "border-green-300 bg-green-50 text-green-700 font-semibold"
              : "border-gray-200 text-gray-700 hover:bg-gray-50"
          }`}
        >
          <span>In Stock Only</span>
          <div
            className={`w-4 h-4 rounded border flex items-center justify-center ${
              inStockOnly ? "bg-green-600 border-green-600 text-white" : "border-gray-300 bg-white"
            }`}
          >
            {inStockOnly && <Check className="w-3 h-3 stroke-[3]" />}
          </div>
        </label>
      </div>

      {/* ── 7. RATING FILTER ── */}
      <div>
        <button
          onClick={() => toggleSection("rating")}
          className="w-full flex items-center justify-between text-sm font-bold text-gray-900 mb-3 cursor-pointer"
        >
          <span>Rating</span>
          {expandedSections.rating ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </button>

        {expandedSections.rating && (
          <div className="space-y-1">
            {[4, 3, 2, 1].map((stars) => {
              const isSelected = minRating === stars;
              return (
                <button
                  key={stars}
                  onClick={() => setMinRating(isSelected ? 0 : stars)}
                  className={`w-full flex items-center justify-between py-1.5 px-2 rounded-md text-xs sm:text-sm cursor-pointer transition-colors ${
                    isSelected ? "bg-amber-50 text-amber-900 font-semibold" : "hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <div className="flex text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < stars ? "fill-current text-amber-400" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-gray-600">& Up</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-amber-600" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Clear All Filters Button */}
      {activeFiltersCount > 0 && (
        <button
          onClick={handleClearAllFilters}
          className="w-full py-2 px-3 flex items-center justify-center gap-2 border border-red-200 text-[#eb1c24] hover:bg-red-50 text-xs sm:text-sm font-bold rounded-md transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All Filters ({activeFiltersCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="w-full bg-[#fdfdfd] min-h-screen pb-16">
      {/* ═══════════════════════════════════════════════════════════════
          BREADCRUMB & HEADER SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <div className="bg-white border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          {/* Breadcrumb Links */}
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
            <Link href="/" className="flex items-center gap-1 hover:text-[#eb1c24] transition-colors">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-semibold text-gray-800">
              {resolvedShopName || selectedCategoryName || "All Products"}
            </span>
          </div>

          {/* Title & Stats */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight font-sans">
                {resolvedShopName ? resolvedShopName : selectedCategoryName ? `${selectedCategoryName} Collection` : "Product Collection"}
              </h1>
              <span className="text-xs sm:text-sm font-bold text-gray-500">
                ({totalItems} {totalItems === 1 ? "Product" : "Products"})
              </span>
            </div>

            {/* Quick Filter Pill Tabs (Top Bar) */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              <button
                onClick={() => {
                  setOnlyDeals(false);
                  setOnlyFeatured(false);
                  setOnlyTopProducts(false);
                  setMinDiscount(0);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  !onlyDeals && !onlyFeatured && !onlyTopProducts && minDiscount === 0
                    ? "bg-gray-900 text-white shadow-xs"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                All Products
              </button>

              <button
                onClick={() => {
                  setOnlyDeals((p) => !p);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all flex items-center gap-1 cursor-pointer ${
                  onlyDeals
                    ? "bg-[#eb1c24] text-white shadow-xs"
                    : "bg-red-50 text-[#eb1c24] hover:bg-red-100"
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Flash Deals</span>
              </button>

              <button
                onClick={() => {
                  setOnlyFeatured((p) => !p);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all flex items-center gap-1 cursor-pointer ${
                  onlyFeatured
                    ? "bg-amber-600 text-white shadow-xs"
                    : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Featured</span>
              </button>

              <button
                onClick={() => {
                  setMinDiscount(minDiscount === 20 ? 0 : 20);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all flex items-center gap-1 cursor-pointer ${
                  minDiscount >= 20
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                }`}
              >
                <BadgePercent className="w-3.5 h-3.5" />
                <span>20%+ OFF</span>
              </button>

              <button
                onClick={() => {
                  setOnlyTopProducts((p) => !p);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all flex items-center gap-1 cursor-pointer ${
                  onlyTopProducts
                    ? "bg-purple-600 text-white shadow-xs"
                    : "bg-purple-50 text-purple-800 hover:bg-purple-100"
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>Best Sellers</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          MAIN LAYOUT: 2-COLUMN (Sidebar + Products Grid)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* ── DESKTOP SIDEBAR (3 Columns) ── */}
          <aside className="hidden lg:block lg:col-span-3 bg-white p-5 rounded-lg border border-gray-200/90 shadow-2xs sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <span className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#eb1c24]" />
                Filters & Deals
              </span>
              {activeFiltersCount > 0 && (
                <button
                  onClick={handleClearAllFilters}
                  className="text-xs text-[#eb1c24] hover:underline font-semibold cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>
            {FilterContent}
          </aside>

          {/* ── PRODUCTS MAIN AREA (9 Columns) ── */}
          <main className="lg:col-span-9 space-y-4">
            
            {/* Top Toolbar: Filter summary + Sort + View switcher + Mobile filter toggle */}
            <div className="bg-white p-3 sm:p-4 rounded-lg border border-gray-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              
              {/* Left: Mobile Filter Button + Product Counter */}
              <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
                <button
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="lg:hidden flex items-center gap-2 px-3.5 py-2 bg-gray-900 text-white rounded text-xs font-bold hover:bg-[#eb1c24] transition-colors cursor-pointer"
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="bg-[#eb1c24] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>

                <p className="text-xs sm:text-sm text-gray-500 font-medium">
                  Showing <span className="text-gray-900 font-bold">{totalItems > 0 ? startIndex + 1 : 0}</span> –{" "}
                  <span className="text-gray-900 font-bold">{Math.min(startIndex + itemsPerPage, totalItems)}</span> of{" "}
                  <span className="text-gray-900 font-bold">{totalItems}</span>
                </p>
              </div>

              {/* Right: Sort By + View Mode Switcher */}
              <div className="flex items-center gap-3 self-end sm:self-auto">
                {/* Sort Dropdown */}
                <div className="flex items-center gap-2 text-xs sm:text-sm">
                  <span className="text-gray-500 font-medium hidden sm:inline">Sort:</span>
                  <div className="relative">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-gray-50 border border-gray-200 rounded px-2.5 py-1.5 pr-7 text-xs sm:text-sm font-semibold text-gray-800 focus:outline-none focus:border-[#eb1c24] appearance-none cursor-pointer"
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2 top-2.5 pointer-events-none" />
                  </div>
                </div>

                {/* View Mode (Grid vs List) */}
                <div className="hidden sm:flex items-center border border-gray-200 rounded overflow-hidden">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 transition-colors cursor-pointer ${
                      viewMode === "grid" ? "bg-gray-900 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                    title="Grid View"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-1.5 transition-colors cursor-pointer ${
                      viewMode === "list" ? "bg-gray-900 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                    title="List View"
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>

            {/* Active Filter Chips */}
            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1 pb-2">
                <span className="text-xs font-bold text-gray-500">Active Filters:</span>

                {searchQuery && (
                  <span className="inline-flex items-center gap-1 bg-red-50 text-[#eb1c24] border border-red-200 text-xs px-2.5 py-0.5 rounded-full font-medium">
                    Search: &quot;{searchQuery}&quot;
                    <button onClick={() => setSearchQuery("")} className="hover:text-black">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {onlyDeals && (
                  <span className="inline-flex items-center gap-1 bg-red-50 text-[#eb1c24] border border-red-200 text-xs px-2.5 py-0.5 rounded-full font-bold">
                    <Flame className="w-3 h-3" /> Flash Deals
                    <button onClick={() => setOnlyDeals(false)} className="hover:text-black">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {onlyFeatured && (
                  <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 text-xs px-2.5 py-0.5 rounded-full font-bold">
                    <Sparkles className="w-3 h-3" /> Featured
                    <button onClick={() => setOnlyFeatured(false)} className="hover:text-black">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {onlyTopProducts && (
                  <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-800 border border-purple-200 text-xs px-2.5 py-0.5 rounded-full font-bold">
                    <Award className="w-3 h-3" /> Best Sellers
                    <button onClick={() => setOnlyTopProducts(false)} className="hover:text-black">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {minDiscount > 0 && (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs px-2.5 py-0.5 rounded-full font-bold">
                    {minDiscount}%+ Discount
                    <button onClick={() => setMinDiscount(0)} className="hover:text-black">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {selectedCategories.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 bg-gray-100 text-gray-800 text-xs px-2.5 py-0.5 rounded-full font-medium capitalize"
                  >
                    Category: {c}
                    <button onClick={() => handleCategoryToggle(c)} className="hover:text-red-600">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {selectedBrands.map((b) => (
                  <span
                    key={b}
                    className="inline-flex items-center gap-1 bg-gray-100 text-gray-800 text-xs px-2.5 py-0.5 rounded-full font-medium capitalize"
                  >
                    Brand: {b}
                    <button onClick={() => handleBrandToggle(b)} className="hover:text-red-600">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {selectedTags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 bg-gray-100 text-gray-800 text-xs px-2.5 py-0.5 rounded-full font-medium capitalize"
                  >
                    #{t}
                    <button onClick={() => handleTagToggle(t)} className="hover:text-red-600">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {(priceRange.min > 0 || priceRange.max < 100000) && (
                  <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-800 text-xs px-2.5 py-0.5 rounded-full font-medium">
                    ৳{priceRange.min} - ৳{priceRange.max}
                    <button
                      onClick={() => {
                        setPriceRange({ min: 0, max: 100000 });
                        setSelectedPreset(0);
                      }}
                      className="hover:text-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {inStockOnly && (
                  <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 border border-green-200 text-xs px-2.5 py-0.5 rounded-full font-medium">
                    In Stock
                    <button onClick={() => setInStockOnly(false)} className="hover:text-black">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {minRating > 0 && (
                  <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 text-xs px-2.5 py-0.5 rounded-full font-medium">
                    ★ {minRating}+
                    <button onClick={() => setMinRating(0)} className="hover:text-black">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                <button
                  onClick={handleClearAllFilters}
                  className="text-xs text-[#eb1c24] hover:underline font-bold ml-1 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* ── PRODUCTS GRID / LIST ── */}
            {isProductsLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5 animate-pulse">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-lg p-3 border border-gray-100 h-72">
                    <div className="w-full aspect-square bg-gray-100 rounded-md mb-3" />
                    <div className="h-4 bg-gray-100 rounded w-3/4 mx-auto mb-2" />
                    <div className="h-4 bg-gray-100 rounded w-1/2 mx-auto" />
                  </div>
                ))}
              </div>
            ) : paginatedProducts.length === 0 ? (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center flex flex-col items-center justify-center space-y-4 shadow-2xs">
                <div className="w-16 h-16 rounded-full bg-red-50 text-[#eb1c24] flex items-center justify-center">
                  <PackageX className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-gray-900">No products match your criteria</h3>
                  <p className="text-xs sm:text-sm text-gray-500 max-w-sm">
                    Try adjusting your deals or price filters, searching for another keyword, or resetting all filters.
                  </p>
                </div>
                <button
                  onClick={handleClearAllFilters}
                  className="px-6 py-2.5 bg-[#eb1c24] hover:bg-[#d0171f] text-white text-xs sm:text-sm font-bold rounded-sm shadow-sm transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
                {paginatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p.raw} />
                ))}
              </div>
            ) : (
              /* List View Mode */
              <div className="space-y-3">
                {paginatedProducts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white p-4 rounded-lg border border-gray-200/90 hover:border-red-200 hover:shadow-md transition-all flex flex-col sm:flex-row items-center gap-4 group"
                  >
                    <Link
                      href={`/product-details?id=${encodeURIComponent(p.id)}`}
                      className="relative w-32 h-32 bg-[#f8f9fa] rounded-md shrink-0 p-2 overflow-hidden flex items-center justify-center"
                    >
                      <Image
                        src={p.image}
                        alt={p.name}
                        fill
                        className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                        sizes="128px"
                        unoptimized={p.image.startsWith("http")}
                      />
                      {p.discount > 0 && (
                        <span className="absolute top-1 left-1 bg-[#eb1c24] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                          -{p.discount}%
                        </span>
                      )}
                    </Link>

                    <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
                      {p.brand && (
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                          {p.brand}
                        </span>
                      )}
                      <Link
                        href={`/product-details?id=${encodeURIComponent(p.id)}`}
                        className="block text-sm sm:text-base font-bold text-gray-900 hover:text-[#eb1c24] transition-colors line-clamp-2"
                      >
                        {p.name}
                      </Link>

                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        <span className="text-[#eb1c24] font-black text-base sm:text-lg">
                          ৳{Math.round(p.price).toLocaleString()}
                        </span>
                        {p.mrp > p.price && (
                          <span className="text-gray-400 text-xs sm:text-sm line-through">
                            ৳{Math.round(p.mrp).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="sm:self-center shrink-0 w-full sm:w-auto">
                      <Link
                        href={`/product-details?id=${encodeURIComponent(p.id)}`}
                        className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 bg-gray-900 hover:bg-[#eb1c24] text-white text-xs font-bold rounded-sm shadow-xs transition-colors cursor-pointer"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ── PAGINATION ── */}
            {totalPages > 1 && (
              <div className="pt-6">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={(page) => {
                    setCurrentPage(page);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  isLoading={isProductsLoading}
                />
              </div>
            )}

          </main>

        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          MOBILE FILTER DRAWER (Slide-over Modal)
      ═══════════════════════════════════════════════════════════════ */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop Blur Overlay */}
          <div
            onClick={() => setIsMobileFilterOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
          />

          {/* Slide-over Container */}
          <div className="fixed inset-y-0 left-0 w-full max-w-xs sm:max-w-sm bg-white z-50 p-6 flex flex-col justify-between shadow-2xl animate-in slide-in-from-left duration-300">
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#eb1c24]" />
                Filter Products
              </h2>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="p-1 rounded text-gray-500 hover:text-black hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Filters Content */}
            <div className="flex-1 overflow-y-auto py-4 pr-1 no-scrollbar">
              {FilterContent}
            </div>

            {/* Drawer Footer Buttons */}
            <div className="pt-4 border-t border-gray-100 flex items-center gap-3">
              <button
                onClick={handleClearAllFilters}
                className="flex-1 py-2.5 border border-gray-300 text-gray-700 text-xs font-bold rounded-sm hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Reset All
              </button>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 py-2.5 bg-[#eb1c24] hover:bg-[#d0171f] text-white text-xs font-bold rounded-sm shadow-sm transition-colors cursor-pointer"
              >
                Apply Filters ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductListing() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center p-12">
          <div className="space-y-4 text-center">
            <div className="w-10 h-10 border-3 border-[#eb1c24] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold text-gray-600">Loading Product Collection...</p>
          </div>
        </div>
      }
    >
      <ProductListingContent />
    </Suspense>
  );
}
