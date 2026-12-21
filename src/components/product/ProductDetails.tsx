/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Heart, Minus, Plus, Shield, Truck, Undo2, Star, ShoppingCart, Copy, CheckCircle, Zap, ThumbsUp, Award, Send, Store, ShieldCheck, ImagePlus, Trash2
} from 'lucide-react';
import CountryFlagSelect from '@/components/shared/CountryFlagSelect';
import { CountryOption, findCountryByNameOrCode } from '@/data/countries';
import { useGetAllProductsQuery } from '@/redux/featured/product/productApi';
import { useGetSingleShopQuery } from '@/redux/featured/shop/shopApi';
import { useSession } from 'next-auth/react';
import { selectCurrentUser } from '@/redux/featured/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { addToCart, selectCartItems } from '@/redux/featured/cart/cartSlice';
import {
  toggleWishlistItem,
  selectIsInWishlist,
} from '@/redux/featured/wishlist/wishlistSlice';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { IProduct } from '@/types/product';
import ProductCard from '@/components/product/ProductCard';
import { trackViewItem, trackAddToCart, trackAddToWishlist } from '@/utils/gtm';

// ---------- helpers ----------
const normalizeText = (v: unknown): string =>
  typeof v === 'string'
    ? v
    : v && typeof (v as any).name === 'string'
      ? (v as any).name
      : '';

const normalizeStringList = (arr: unknown): string[] =>
  Array.isArray(arr)
    ? arr
      .map((x) =>
        typeof x === 'string'
          ? x
          : x && typeof (x as any).name === 'string'
            ? (x as any).name
            : ''
      )
      .filter(Boolean)
    : [];

function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ');
}

type ProductImage = { src: string; alt: string };
type ColorOption = { name: string; hex: string };
type SizeOption = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

type Badge = 'SALE' | 'In Stock' | 'Out of Stock' | 'Limited Edition';

type ProductView = {
  title: string;
  description: string;
  price: number;
  compareAt: number;
  rating: number;
  reviews: number;
  sold: number;
  badges: Badge[];
  brand: string;
  categories: string[];
  tags: string[];
  specifications: {
    sku: string;
    weight?: string;
    dimensions: { length?: string; width?: string; height?: string };
    status: string;
    quantity: number;
  };
  productHighlights?: any[];
  featuresAndBenefits?: any[];
  careInstructions?: string[];
};

interface ProductDetailsProps {
  product?: IProduct | null;
  productId?: string;
}

export default function ProductDetails({ product }: ProductDetailsProps) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { data: session } = useSession();
  const currentUser = useAppSelector(selectCurrentUser);
  const reduxToken = useAppSelector((state: any) => state.auth?.token);
  const token =
    reduxToken ||
    (session as any)?.accessToken ||
    (session as any)?.user?.accessToken;
  const userId =
    (session?.user as any)?._id ||
    (session?.user as any)?.id ||
    currentUser?._id ||
    currentUser?.id;
  const userRole = (
    (session?.user as any)?.role ||
    currentUser?.role ||
    ""
  ).toLowerCase();
  const isVendorUser = userRole === "vendor" || userRole === "seller";
  const rawShop = (product as any)?.shopId;
  const shopObj = typeof rawShop === "object" && rawShop !== null ? rawShop : null;
  const shopIdStr = shopObj?._id
    ? String(shopObj._id)
    : shopObj?.id
    ? String(shopObj.id)
    : typeof rawShop === "string"
    ? rawShop
    : "";
  const directVendorName =
    shopObj?.basicInfo?.name ||
    shopObj?.name ||
    (product as any)?.shopName ||
    (product as any)?.vendorName ||
    "";
  const { data: singleShopRes } = useGetSingleShopQuery(shopIdStr, {
    skip: Boolean(directVendorName || !shopIdStr),
  });
  const resolvedShop = shopObj || singleShopRes?.data || singleShopRes || null;
  const vendorName =
    directVendorName ||
    resolvedShop?.basicInfo?.name ||
    resolvedShop?.name ||
    "";
  const vendorLogo = resolvedShop?.logo || "";

  const productVendorId =
    resolvedShop?.vendorId?._id ||
    resolvedShop?.vendorId ||
    (product as any)?.vendorId?._id ||
    (product as any)?.vendorId;
  const isOwnProduct = Boolean(
    isVendorUser && userId && productVendorId && String(userId) === String(productVendorId)
  );

  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquiryQty, setInquiryQty] = useState<number>(
    (product as any)?.productInfo?.moq || 50
  );
  const [inquiryTargetPrice, setInquiryTargetPrice] = useState("");
  const [inquiryNote, setInquiryNote] = useState("");
  const [inquiryCountry, setInquiryCountry] = useState<CountryOption | null>(null);
  const [inquiryDeliveryLocation, setInquiryDeliveryLocation] = useState("");
  const [inquiryImages, setInquiryImages] = useState<File[]>([]);
  const [inquiryPreviews, setInquiryPreviews] = useState<string[]>([]);
  const [sendingInquiry, setSendingInquiry] = useState(false);

  useEffect(() => {
    const uCountry =
      (currentUser as any)?.country ||
      (currentUser as any)?.address?.country ||
      (session?.user as any)?.country;
    const uCode =
      (currentUser as any)?.countryCode || (session?.user as any)?.countryCode;
    const matched = findCountryByNameOrCode(uCountry, uCode);
    if (matched) {
      setInquiryCountry((prev) => prev || matched);
      return;
    }
    if (!token) return;
    const apiBase =
      process.env.NEXT_PUBLIC_BASE_API || "http://localhost:5000/api/v1";
    fetch(`${apiBase}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        const me = json?.data;
        const m = findCountryByNameOrCode(
          me?.country || me?.address?.country,
          me?.countryCode
        );
        if (m) setInquiryCountry((prev) => prev || m);
      })
      .catch(() => {});
  }, [currentUser, session, token]);

  const handleInquiryImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = 5 - inquiryImages.length;
    if (remaining <= 0) {
      toast.error("Maximum 5 images allowed");
      return;
    }
    const chosen = files.slice(0, remaining);
    setInquiryImages((prev) => [...prev, ...chosen]);
    chosen.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInquiryPreviews((prev) => [...prev, String(reader.result || "")]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const removeInquiryImage = (idx: number) => {
    setInquiryImages((prev) => prev.filter((_, i) => i !== idx));
    setInquiryPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const trackedProductId = useRef<string | null>(null);

  const { data: productsData } = useGetAllProductsQuery();
  const cartItems = useAppSelector(selectCartItems);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Track product view - only once per product
    if (product?._id && trackedProductId.current !== product._id) {
      trackedProductId.current = product._id;
      trackViewItem({
        item_id: String(product._id),
        item_name: product.description?.name || 'Untitled Product',
        price: Number(product.productInfo?.salePrice === 0 ? product.productInfo?.price : product.productInfo?.salePrice),
        item_category: normalizeStringList(product.brandAndCategories?.categories)[0],
        item_brand: normalizeText(product.brandAndCategories?.brand),
      });
    }
  }, [product]);

  const staticColors = useMemo<ColorOption[]>(() => [
    // Basic Colors
    { name: 'Black', hex: '#000000' },
    { name: 'White', hex: '#FFFFFF' },
    { name: 'Gray', hex: '#808080' },
    { name: 'Grey', hex: '#808080' },

    // Reds
    { name: 'Red', hex: '#FF0000' },
    { name: 'Crimson', hex: '#DC143C' },
    { name: 'Maroon', hex: '#800000' },
    { name: 'Dark Red', hex: '#8B0000' },
    { name: 'Fire Red', hex: '#FF4500' },

    // Blues
    { name: 'Blue', hex: '#0000FF' },
    { name: 'Navy', hex: '#000080' },
    { name: 'Navy Blue', hex: '#0b2545' },
    { name: 'Royal Blue', hex: '#4169E1' },
    { name: 'Sky Blue', hex: '#87CEEB' },
    { name: 'Light Blue', hex: '#ADD8E6' },
    { name: 'Dark Blue', hex: '#00008B' },

    // Greens
    { name: 'Green', hex: '#008000' },
    { name: 'Dark Green', hex: '#006400' },
    { name: 'Forest Green', hex: '#228B22' },
    { name: 'Lime Green', hex: '#32CD32' },
    { name: 'Olive', hex: '#808000' },

    // Yellows
    { name: 'Yellow', hex: '#FFFF00' },
    { name: 'Gold', hex: '#FFD700' },
    { name: 'Orange', hex: '#FFA500' },
    { name: 'Dark Orange', hex: '#FF8C00' },

    // Purples
    { name: 'Purple', hex: '#800080' },
    { name: 'Violet', hex: '#8A2BE2' },
    { name: 'Magenta', hex: '#FF00FF' },
    { name: 'Pink', hex: '#FFC0CB' },
    { name: 'Hot Pink', hex: '#FF69B4' },

    // Browns
    { name: 'Brown', hex: '#A52A2A' },
    { name: 'Chocolate', hex: '#D2691E' },
    { name: 'Tan', hex: '#D2B48C' },
    { name: 'Beige', hex: '#F5F5DC' },

    // Metallics
    { name: 'Silver', hex: '#C0C0C0' },
    { name: 'Gold', hex: '#FFD700' },
    { name: 'Bronze', hex: '#CD7F32' },
    { name: 'Copper', hex: '#B87333' },

    // Grays
    { name: 'Light Gray', hex: '#D3D3D3' },
    { name: 'Dark Gray', hex: '#A9A9A9' },
    { name: 'Charcoal', hex: '#36454F' },
    { name: 'Titanium Gray', hex: '#808080' },

    // Other Common Colors
    { name: 'Turquoise', hex: '#40E0D0' },
    { name: 'Teal', hex: '#008080' },
    { name: 'Cyan', hex: '#00FFFF' },
    { name: 'Indigo', hex: '#4B0082' },
    { name: 'Coral', hex: '#FF7F50' },
    { name: 'Salmon', hex: '#FA8072' },
    { name: 'Khaki', hex: '#F0E68C' },
    { name: 'Ivory', hex: '#FFFFF0' },
    { name: 'Cream', hex: '#FFFDD0' },

    // Additional Fashion Colors
    { name: 'Rose', hex: '#FF007F' },
    { name: 'Fuchsia', hex: '#FF00FF' },
    { name: 'Lavender', hex: '#E6E6FA' },
    { name: 'Mint', hex: '#98FB98' },
    { name: 'Peach', hex: '#FFCBA4' },
    { name: 'Burgundy', hex: '#800020' },
    { name: 'Wine', hex: '#722F37' },
    { name: 'Mustard', hex: '#FFDB58' },
    { name: 'Rust', hex: '#B7410E' },
    { name: 'Sage', hex: '#9CAF88' },
    { name: 'Mauve', hex: '#E0B0FF' },
    { name: 'Plum', hex: '#DDA0DD' },
    { name: 'Emerald', hex: '#50C878' },
    { name: 'Ruby', hex: '#E0115F' },
    { name: 'Sapphire', hex: '#0F52BA' },
    { name: 'Amber', hex: '#FFBF00' },
    { name: 'Jade', hex: '#00A86B' },
    { name: 'Pearl', hex: '#F8F6F0' },
    { name: 'Onyx', hex: '#353839' },
    { name: 'Slate', hex: '#708090' },
    { name: 'Ash', hex: '#B2BEB5' },
    { name: 'Stone', hex: '#928E85' },
    { name: 'Sand', hex: '#C2B280' },
    { name: 'Camel', hex: '#C19A6B' },
    { name: 'Taupe', hex: '#483C32' },
    { name: 'Mocha', hex: '#967117' },
    { name: 'Espresso', hex: '#6F4E37' },
    { name: 'Vanilla', hex: '#F3E5AB' },
    { name: 'Champagne', hex: '#F7E7CE' },
    { name: 'Rose Gold', hex: '#E8B4B8' },
    { name: 'Platinum', hex: '#E5E4E2' },
    { name: 'Steel', hex: '#71797E' },
    { name: 'Gunmetal', hex: '#2C3539' },
    { name: 'Pewter', hex: '#96A8A1' },
    { name: 'Mint Green', hex: '#98FB98' },
    { name: 'Sea Green', hex: '#2E8B57' },
    { name: 'Lime', hex: '#00FF00' },
    { name: 'Neon Green', hex: '#39FF14' },
    { name: 'Electric Blue', hex: '#7DF9FF' },
    { name: 'Cobalt', hex: '#0047AB' },
    { name: 'Cerulean', hex: '#007BA7' },
    { name: 'Azure', hex: '#007FFF' },
    { name: 'Powder Blue', hex: '#B0E0E6' },
    { name: 'Baby Blue', hex: '#89CFF0' },
    { name: 'Periwinkle', hex: '#CCCCFF' },
    { name: 'Lilac', hex: '#C8A2C8' },
    { name: 'Orchid', hex: '#DA70D6' },
    { name: 'Thistle', hex: '#D8BFD8' },
    { name: 'Blush', hex: '#DE5D83' },
    { name: 'Dusty Rose', hex: '#DCAE96' },
    { name: 'Terracotta', hex: '#E2725B' },
    { name: 'Brick', hex: '#CB4154' },
    { name: 'Scarlet', hex: '#FF2400' },
    { name: 'Cherry', hex: '#DE3163' },
    { name: 'Raspberry', hex: '#E30B5C' },
    { name: 'Strawberry', hex: '#FC5A8D' },
    { name: 'Watermelon', hex: '#FF7F7F' },
    { name: 'Apricot', hex: '#FBCEB1' },
    { name: 'Tangerine', hex: '#F28500' },
    { name: 'Papaya', hex: '#FFEFD5' },
    { name: 'Mango', hex: '#FDBE02' },
    { name: 'Lemon', hex: '#FFF700' },
    { name: 'Canary', hex: '#FFFF99' },
    { name: 'Butter', hex: '#FFFF8B' },
    { name: 'Honey', hex: '#FFB347' },
    { name: 'Caramel', hex: '#AF6F09' },
    { name: 'Cinnamon', hex: '#D2691E' },
    { name: 'Coffee', hex: '#6F4E37' },
    { name: 'Cocoa', hex: '#D2691E' },
    { name: 'Mahogany', hex: '#C04000' },
    { name: 'Chestnut', hex: '#954535' },
    { name: 'Auburn', hex: '#A52A2A' },
    { name: 'Sienna', hex: '#A0522D' },
    { name: 'Umber', hex: '#635147' },
    { name: 'Sepia', hex: '#704214' },
  ], []);
  //const staticSizes: SizeOption[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  // Extract colors from specifications
  const availableColors = useMemo(() => {
    const specs = (product as any)?.specifications;
    if (!specs || !Array.isArray(specs)) {
      return [];
    }
    const colorSpecs = specs.filter((spec: any) =>
      spec.key && spec.key.toLowerCase() === 'color' && spec.value
    );
    if (colorSpecs.length === 0) {
      return [];
    }

    const colors = colorSpecs.map((spec: any) => {
      const colorName = spec.value;
      const staticColor = staticColors.find(c =>
        c.name.toLowerCase() === colorName.toLowerCase()
      );
      return staticColor || { name: colorName, hex: '#6B7280' };
    });
    return colors;
  }, [product, staticColors]);

  // Extract dynamic sizes from API specifications
  const dynamicSizes = useMemo(() => {
    const specs = (product as any)?.specifications;
    if (!specs || !Array.isArray(specs)) return [];
    return specs
      .filter((spec: any) => spec.key?.toLowerCase() === 'size' && spec.value)
      .map((spec: any) => spec.value);
  }, [product]);

  const hasDynamicSizes = dynamicSizes.length > 0;
  const showStaticSizes = !hasDynamicSizes;

  const [mainIdx, setMainIdx] = useState(0);
  const [color, setColor] = useState<ColorOption | null>(null);

  // Set initial color only once when availableColors first loads
  useEffect(() => {
    if (availableColors.length > 0 && !color) {
      setColor(availableColors[0]);
    }
  }, [availableColors, color]);
  const [size, setSize] = useState<string>('');

  // Set initial size
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});

  useEffect(() => {
    if ((product as any)?.productType === 'variable' && (product as any)?.attributes) {
      const initial: Record<string, string> = {};
      (product as any).attributes.forEach((attr: any) => {
        if (attr.values && attr.values.length > 0) {
          initial[attr.name] = attr.values[0];
        }
      });
      setSelectedAttributes(initial);
    }
  }, [product]);

  const currentVariant = useMemo(() => {
    if ((product as any)?.productType !== 'variable' || !(product as any)?.variants) return null;
    return (product as any).variants.find((v: any) => {
      return Object.entries(selectedAttributes).every(
        ([key, val]) => v.attributes?.[key] === val
      );
    });
  }, [product, selectedAttributes]);

  useEffect(() => {
    if (hasDynamicSizes && dynamicSizes.length > 0 && !size) {
      setSize(dynamicSizes[0]);
    }
  }, [hasDynamicSizes, dynamicSizes, size]);
  const [qty, setQty] = useState(1);
  const productIdStr = String(product?._id || '');
  const isInWishlist = useAppSelector(selectIsInWishlist(productIdStr));
  const [message, setMessage] = useState<null | { type: 'cart' | 'wish'; text: string }>(null);

  const images: ProductImage[] = useMemo(() => {
    if (!product) {
      return [{ src: '/placeholder.png', alt: 'Product placeholder' }];
    }
    const list: ProductImage[] = [];
    if (product.featuredImg) {
      list.push({
        src: product.featuredImg,
        alt: product.description?.name || 'Product image',
      });
    }
    if (product.gallery && product.gallery.length > 0) {
      product.gallery.forEach((img: string, index: number) => {
        list.push({
          src: img,
          alt: `${product.description?.name || 'Product'} - Image ${index + 2}`,
        });
      });
    }
    if (list.length === 0) {
      list.push({ src: '/placeholder.png', alt: 'Product placeholder' });
    }
    return list;
  }, [product]);

  const productView = useMemo<ProductView>(() => {
    if (!product) {
      return {
        title: 'Loading...',
        description: 'Loading product details...',
        price: 0,
        compareAt: 0,
        rating: 4.8,
        reviews: 0,
        sold: 0,
        badges: [] as Badge[],
        brand: '',
        categories: [],
        tags: [],
        specifications: {
          sku: '',
          weight: '',
          dimensions: { length: '', width: '', height: '' },
          status: '',
          quantity: 0,
        },
      };
    }

    let salePrice = product.productInfo?.salePrice || 0;
    let regularPrice = product.productInfo?.price || 0;
    let prodQty = product.productInfo?.quantity || 0;

    if (currentVariant) {
      salePrice = currentVariant.salePrice || 0;
      regularPrice = currentVariant.price || 0;
      prodQty = currentVariant.quantity ?? 0;
    }

    const displayPrice = salePrice === 0 ? regularPrice : salePrice;
    const compareAtPrice = regularPrice > displayPrice ? regularPrice : displayPrice * 1.3;

    const badges: Badge[] = [];
    if (salePrice > 0 && salePrice < regularPrice) badges.push('SALE');
    if (prodQty > 0) badges.push('In Stock');
    else badges.push('Out of Stock');
    if (prodQty < 10 && prodQty > 0) badges.push('Limited Edition');

    return {
      title: product.description?.name || 'Untitled Product',
      description: product.description?.description || 'No description available',
      price: displayPrice,
      compareAt: compareAtPrice,
      rating: 4.8,
      reviews: Math.floor((product.productInfo?.quantity || 0) * 0.1) + 5,
      sold: Math.floor((product.productInfo?.quantity || 0) * 2) + 10,
      badges,
      brand: normalizeText(product.brandAndCategories?.brand),
      categories: normalizeStringList(product.brandAndCategories?.categories),
      tags: normalizeStringList(product.brandAndCategories?.tags),
      specifications: {
        sku: product.productInfo?.sku || '',
        dimensions: {
          length: product.productInfo?.length || '',
          width: product.productInfo?.width || '',
          height: product.productInfo?.height || '',
        },
        status: product.description?.status || '',
        quantity: prodQty,
      },
      productHighlights: (product as any).productHighlights || [],
      featuresAndBenefits: (product as any).featuresAndBenefits || [],
      careInstructions: (product as any).careInstructions || [],
    };
  }, [product, currentVariant]);

  const discountPct = useMemo(() => {
    if (productView.compareAt <= productView.price) return 0;
    const diff = productView.compareAt - productView.price;
    return Math.round((diff / productView.compareAt) * 100);
  }, [productView.compareAt, productView.price]);

  const relatedProducts = useMemo(() => {
    // 1. Try to use specific related products set by admin
    if (product && product.relatedProducts && product.relatedProducts.length > 0) {
      return product.relatedProducts.slice(0, 4).map((p: any) => ({
        id: p._id,
        name: p.description?.name || 'Untitled Product',
        image: p.featuredImg || '/placeholder.png',
        shopId: p.shopId,
        price: `${p.productInfo?.salePrice === 0 ? p.productInfo?.price || 0 : p.productInfo?.salePrice || 0}`,
        oldPrice: p.productInfo?.price && p.productInfo.price > (p.productInfo.salePrice || 0)
          ? `${p.productInfo.price}`
          : undefined,
        sold: Math.floor((p.productInfo?.quantity || 0) * 1.5) + 20,
      }));
    }
    // 2. Fallback to just grabbing random products
    if (!productsData || productsData.length <= 1 || !product) return [];
    return productsData
      .filter((p: any) => p._id !== product._id)
      .slice(0, 4)
      .map((p: any) => ({
        id: p._id,
        name: p.description?.name || 'Untitled Product',
        image: p.featuredImg || '/placeholder.png',
        shopId: p.shopId,
        price: `${p.productInfo?.salePrice === 0 ? p.productInfo?.price || 0 : p.productInfo?.salePrice || 0}`,
        oldPrice:
          p.productInfo?.price && p.productInfo.price > (p.productInfo.salePrice || 0)
            ? `${p.productInfo.price}`
            : undefined,
        sold: Math.floor((p.productInfo?.quantity || 0) * 1.5) + 20,
      }));
  }, [productsData, product]);
  console.log("relatedProducts", relatedProducts);

  const handleQty = (dir: 'dec' | 'inc') =>
    setQty((q) => {
      const next = dir === 'inc' ? q + 1 : q - 1;
      const maxQty = Math.min(10, productView.specifications.quantity || 1);
      return Math.min(maxQty, Math.max(1, next));
    });

  const handleAddToCart = () => {
    if (!product?._id) {
      toast.error("Invalid product");
      return;
    }

    if (productView.specifications.quantity === 0) {
      toast.error("Out of stock");
      return;
    }

    // Create cart item
    const cartItem = {
      productId: String(product._id),
      productName: productView.title,
      unitPrice: productView.price,
      quantity: qty,
      productImage: images[mainIdx]?.src || '/placeholder.png',
      // Store selected attributes if variable, else use standard color/size
      ...((product as any)?.productType === 'variable'
        ? { color: JSON.stringify(selectedAttributes), size: 'Variable' }
        : { color: availableColors.length > 0 && color ? color.name : 'Default', size: showStaticSizes || hasDynamicSizes ? size : 'One Size' }),
    };

    dispatch(addToCart(cartItem));
    toast.success("Added to cart successfully!");
    setMessage({ type: "cart", text: "Added to cart successfully!" });

    // Track add to cart event
    trackAddToCart({
      item_id: String(product._id),
      item_name: product.description?.name || 'Untitled Product',
      price: cartItem.unitPrice,
      quantity: qty,
      item_category: normalizeStringList(product.brandAndCategories?.categories)[0],
    });

    // Clear message after 3 seconds
    setTimeout(() => setMessage(null), 3000);
  };

  const handleBuyNow = () => {
    if (!product?._id) {
      toast.error("Invalid product");
      return;
    }

    if (productView.specifications.quantity === 0) {
      toast.error("Out of stock");
      return;
    }

    // Add to cart first
    handleAddToCart();

    // Navigate to checkout
    setTimeout(() => {
      toast.success("Redirecting to checkout...");
      router.push('/dashboard/checkout');
    }, 500);
  };

  const toggleWishlist = () => {
    if (!product || !productIdStr) return;

    const wishlistItem = {
      productId: productIdStr,
      name: product.description?.name || 'Untitled Product',
      price: productView.price,
      image: images[0]?.src || '/placeholder.png',
      category:
        normalizeStringList(product.brandAndCategories?.categories)[0] ||
        'General',
      slug: product.description?.slug,
    };

    dispatch(toggleWishlistItem(wishlistItem));

    if (!isInWishlist) {
      toast.success('Added to wishlist!');
      trackAddToWishlist({
        item_id: productIdStr,
        item_name: wishlistItem.name,
        price: productView.price,
        item_category: wishlistItem.category,
      });
    } else {
      toast.success('Removed from wishlist!');
    }
  };

  const isAddedToCart = useMemo(() => {
    if (!product?._id) return false;
    const productIdStr = String(product._id);
    return cartItems.some((item: any) => item.productId === productIdStr);
  }, [cartItems, product]);

  console.log(productView.featuresAndBenefits)

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* LEFT: media */}
        <div>
          <div className="relative aspect-square rounded-xl overflow-hidden bg-white shadow-sm ring-1 ring-gray-200">
            <Image
              src={images[mainIdx]?.src || '/placeholder.png'}
              alt={images[mainIdx]?.alt || 'Product image'}
              fill
              className="object-contain"
              sizes="(max-width:768px) 100vw, 600px"
              priority
            />
          </div>

          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {images.map((img, i) => (
                <button
                  key={img.src + i}
                  onClick={() => setMainIdx(i)}
                  aria-label={`Show image ${i + 1}`}
                  className={cn(
                    'relative aspect-square rounded-lg overflow-hidden ring-1 transition',
                    mainIdx === i ? 'ring-orange-500' : 'ring-gray-200 hover:ring-gray-300'
                  )}
                >
                  <Image src={img.src} alt={img.alt} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Product Description */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 text-2xl mb-2">Product Description</h3>
            <div className="text-gray-600 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: productView.description }} />
          </div>
        </div>

        {/* RIGHT: details */}
        <div>
          {/* Badges */}
          {/* <div className="flex flex-wrap gap-2 mb-2">
            {productView.badges.includes('SALE') && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500 text-white">SALE</span>
            )}
            {productView.badges.includes('In Stock') && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full border border-green-600 text-green-700">In Stock</span>
            )}
            {productView.badges.includes('Out of Stock') && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full border border-red-600 text-red-700">Out of Stock</span>
            )}
            {productView.badges.includes('Limited Edition') && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full border border-amber-400 text-amber-400">Limited Edition</span>
            )}
          </div> */}

          <h1 className="text-3xl md:text-3xl font-bold">{productView.title}</h1>

          {(productView.brand || productView.categories.length > 0) && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-gray-600">
              {productView.brand && <span className="bg-gray-100 px-2 py-1 rounded">Brand: {productView.brand}</span>}
              {productView.categories.map((cat, i) => (
                <span key={`${cat}-${i}`} className="bg-blue-50 px-2 py-1 rounded text-blue-700">
                  {cat}
                </span>
              ))}
            </div>
          )}

          {/* Supplier / Vendor Info */}
          {vendorName && (
            <div className="mt-3 p-3 bg-white border border-gray-200 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden relative shrink-0 flex items-center justify-center">
                  {vendorLogo ? (
                    <Image
                      src={vendorLogo}
                      alt={vendorName}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <Store className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-gray-500 font-medium leading-none">
                    Supplier / Vendor
                  </p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-sm font-bold text-gray-900 truncate">
                      {vendorName}
                    </span>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  </div>
                </div>
              </div>

              {shopIdStr && (
                <Link
                  href={`/product-listing?shopId=${encodeURIComponent(shopIdStr)}&shopName=${encodeURIComponent(vendorName)}`}
                  className="shrink-0 text-xs font-semibold text-[#eb1c24] hover:text-[#c71118] bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Visit Shop
                </Link>
              )}
            </div>
          )}

          {/* rating row */}
          {/* <div className="flex items-center gap-2 mt-3">
            <Stars value={productView.rating} />
            <span className="text-sm text-gray-600">({productView.reviews} reviews)</span>
            <span className="text-sm text-green-600">• {productView.sold.toLocaleString()} sold</span>
          </div> */}

          {/* B2B Price & Sourcing Terms Display */}
          <div className="bg-gray-50 border border-gray-200/80 p-4 rounded-xl mt-4 space-y-2">
            <div className="flex flex-wrap items-baseline gap-3">
              {(product?.productInfo?.showPrice ?? true) && (product?.productInfo?.price !== null && product?.productInfo?.price !== undefined && Number(product?.productInfo?.price) > 0) ? (
                <>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-[#eb1c24]">
                      {product?.productInfo?.currency === "USD" ? "$" : "৳"}
                      {Number(product.productInfo.price).toLocaleString()}
                    </span>
                    <span className="text-sm font-semibold text-gray-600">
                      / {product?.productInfo?.priceUnit || product?.description?.unit || "Piece"}
                    </span>
                  </div>

                  {product?.productInfo?.negotiable && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 uppercase tracking-wider">
                      Negotiable
                    </span>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-extrabold text-gray-900">
                    Contact for Price
                  </span>
                  <span className="text-xs font-bold text-gray-500 bg-gray-200 px-2 py-0.5 rounded">
                    Wholesale Inquiry Only
                  </span>
                </div>
              )}
            </div>

            {/* MOQ Display alongside price */}
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-700 pt-1 border-t border-gray-200/60">
              <span className="text-gray-500 uppercase tracking-wider text-[11px]">Minimum Order Quantity (MOQ):</span>
              <span className="text-[#eb1c24] font-black text-sm">
                {product?.productInfo?.moq || 50} {product?.productInfo?.priceUnit || product?.description?.unit || "Pcs"}
              </span>
            </div>
          </div>

          {/* Stock Status */}
          {/* <div className="flex items-center gap-2 mt-4">
            {productView.specifications.quantity > 0 ? (
              <>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-green-600 font-medium">In Stock ({productView.specifications.quantity} left)</span>
              </>
            ) : (
              <>
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-red-600 font-medium">Out of Stock</span>
              </>
            )}
          </div> */}



          {/* Variable Product Attributes Picker */}
          {(product as any)?.productType === 'variable' && (product as any)?.attributes ? (
            <div className="mt-6 space-y-4">
              {(product as any).attributes.map((attr: any) => (
                <div key={attr.name}>
                  <p className="text-sm font-medium">{attr.name}: {selectedAttributes[attr.name]}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {attr.values.map((val: string) => {
                      const isSelected = selectedAttributes[attr.name] === val;
                      return (
                        <button
                          key={val}
                          onClick={() => setSelectedAttributes((prev) => ({ ...prev, [attr.name]: val }))}
                          className={cn(
                            'px-4 py-2 border rounded-md text-sm font-medium transition-colors',
                            isSelected
                              ? 'border-gray-900 bg-gray-900 text-white'
                              : 'border-gray-300 text-gray-700 hover:border-gray-900'
                          )}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* fallback to standard colors and sizes if not a variable product */}
              {availableColors.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-medium">Color: {color?.name || 'Select Color'}</p>
                  <div className="flex gap-2 mt-2">
                    {availableColors.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => setColor(c)}
                        className={cn(
                          'size-7 rounded-full ring-1 transition-all duration-200 relative opacity-70 hover:opacity-90',
                          c.name === color?.name
                            ? 'ring-2 ring-black ring-offset-2 scale-110 shadow-lg opacity-100 brightness-110'
                            : 'ring-gray-300 hover:ring-gray-400 hover:scale-105 shadow-sm'
                        )}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {hasDynamicSizes && (
                <div className="mt-6">
                  <p className="text-sm font-medium">Size: {size || 'Select Size'}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {dynamicSizes.map((s: string) => (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        className={cn(
                          'px-4 py-2 border rounded-md text-sm font-medium transition-colors',
                          size === s
                            ? 'border-gray-900 bg-gray-900 text-white'
                            : 'border-gray-300 text-gray-700 hover:border-gray-900'
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}



          {/* B2B Sourcing Actions (No Add to Cart or Checkout) */}
          <div className="mt-8 space-y-3">
            {/* MOQ and Lead Time Info Banner */}
            <div className="p-3 bg-red-50/50 border border-red-100 rounded-xl text-xs space-y-1">
              <div className="flex items-center justify-between text-gray-800">
                <span className="font-semibold text-gray-500">Minimum Order Quantity (MOQ):</span>
                <span className="font-extrabold text-[#eb1c24] text-sm">50 Pcs / Wholesale</span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span>Supply Ability:</span>
                <span className="font-medium text-gray-800">5,000 Pcs / Month</span>
              </div>
            </div>

            {/* Send Inquiry Button (Hidden for Vendors) */}
            {!isOwnProduct && (
              <Button
                onClick={() => {
                  setInquiryModalOpen(true);
                }}
                className="w-full py-6 text-base font-bold bg-[#eb1c24] hover:bg-[#c71118] text-white shadow-md transition-all rounded-xl cursor-pointer"
              >
                <Send className="w-5 h-5 mr-2" />
                Send Inquiry / Request a Quotation
              </Button>
            )}

            {inquiryModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b pb-3">
                    <h3 className="text-base font-black text-gray-900">
                      Request a Quotation
                    </h3>
                    <button
                      type="button"
                      onClick={() => setInquiryModalOpen(false)}
                      className="text-gray-400 hover:text-gray-700 font-bold"
                    >
                      ✕
                    </button>
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!userId) {
                        toast.error("Please login as a Buyer to send an inquiry.");
                        router.push("/auth/login");
                        return;
                      }
                      setSendingInquiry(true);
                      try {
                        const baseUrl =
                          process.env.NEXT_PUBLIC_BASE_API ||
                          "http://localhost:5000/api/v1";
                        const formData = new FormData();
                        formData.append(
                          "data",
                          JSON.stringify({
                            buyerId: userId,
                            targetShopId:
                              (product as any)?.shopId?._id ||
                              (product as any)?.shopId ||
                              undefined,
                            productId: product?._id,
                            title: `Product Inquiry: ${productView.title}`,
                            category:
                              (product as any)?.brandAndCategories?.categories?.[0]?.name ||
                              "General Wholesale",
                            quantity: Number(inquiryQty) || 1,
                            unit: (product as any)?.description?.unit || "Piece",
                            targetPrice: inquiryTargetPrice
                              ? Number(inquiryTargetPrice)
                              : undefined,
                            deliveryLocation:
                              inquiryDeliveryLocation.trim() ||
                              inquiryCountry?.name ||
                              (currentUser as any)?.country ||
                              "Bangladesh",
                            ...(inquiryCountry
                              ? {
                                  buyerCountry: inquiryCountry.name,
                                  buyerCountryCode: inquiryCountry.code,
                                  buyerCountryFlag: inquiryCountry.flag,
                                }
                              : {}),
                            images:
                              inquiryImages.length === 0 &&
                              (images[mainIdx]?.src || (product as any)?.featuredImg)
                                ? [images[mainIdx]?.src || (product as any)?.featuredImg]
                                : [],
                            description:
                              inquiryNote.trim() ||
                              `Requesting wholesale quotation for ${productView.title} (SKU: ${productView.specifications.sku || "N/A"})`,
                          })
                        );
                        inquiryImages.forEach((file) =>
                          formData.append("images", file)
                        );

                        const res = await fetch(`${baseUrl}/rfq`, {
                          method: "POST",
                          credentials: "include",
                          headers: {
                            ...(token ? { Authorization: `Bearer ${token}` } : {}),
                          },
                          body: formData,
                        });
                        const json = await res.json();
                        if (json.success) {
                          toast.success("Quotation request sent successfully!");
                          setInquiryModalOpen(false);
                          setInquiryNote("");
                          setInquiryTargetPrice("");
                          setInquiryImages([]);
                          setInquiryPreviews([]);
                        } else {
                          toast.error(json.message || "Failed to send inquiry");
                        }
                      } catch (err: any) {
                        toast.error(err.message || "Error sending inquiry");
                      } finally {
                        setSendingInquiry(false);
                      }
                    }}
                    className="space-y-3 text-xs"
                  >
                    <div className="p-3 bg-gray-50 rounded-xl font-semibold text-gray-800">
                      {productView.title}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <CountryFlagSelect
                        label="Buyer Country & Flag"
                        placeholder="Auto from account / select"
                        value={inquiryCountry?.name || ""}
                        onChange={setInquiryCountry}
                        required={false}
                      />
                      <div>
                        <label className="font-bold text-gray-700 block mb-1">
                          Delivery Location *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Dhaka, Chittagong Port..."
                          value={inquiryDeliveryLocation}
                          onChange={(e) => setInquiryDeliveryLocation(e.target.value)}
                          className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:border-[#eb1c24]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-bold text-gray-700 block mb-1">
                          Required Quantity *
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={inquiryQty}
                          onChange={(e) => setInquiryQty(Number(e.target.value))}
                          className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:border-[#eb1c24]"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-gray-700 block mb-1">
                          Target Price (৳)
                        </label>
                        <input
                          type="number"
                          min={0}
                          placeholder="Optional"
                          value={inquiryTargetPrice}
                          onChange={(e) => setInquiryTargetPrice(e.target.value)}
                          className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-gray-700 block mb-1.5">
                        Product Photo / Reference Images (Optional)
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        {inquiryPreviews.map((src, idx) => (
                          <div
                            key={idx}
                            className="relative w-14 h-14 rounded-lg border border-gray-200 overflow-hidden bg-gray-50"
                          >
                            <img
                              src={src}
                              alt={`Inquiry photo ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeInquiryImage(idx)}
                              className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-black/65 text-white hover:bg-[#eb1c24]"
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        ))}
                        {inquiryImages.length < 5 && (
                          <label className="w-14 h-14 rounded-lg border-2 border-dashed border-gray-300 hover:border-[#eb1c24] flex flex-col items-center justify-center gap-0.5 cursor-pointer text-gray-500 hover:text-[#eb1c24] transition bg-gray-50">
                            <ImagePlus size={14} />
                            <span className="text-[9px] font-bold">Add Pic</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={handleInquiryImageSelect}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-gray-700 block mb-1">
                        Message / Requirements
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Mention custom packaging, sample request, or delivery timeline..."
                        value={inquiryNote}
                        onChange={(e) => setInquiryNote(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:border-[#eb1c24]"
                      />
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setInquiryModalOpen(false)}
                        className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-gray-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={sendingInquiry}
                        className="px-5 py-2 bg-[#eb1c24] hover:bg-[#c71118] text-white rounded-xl font-bold"
                      >
                        {sendingInquiry ? "Sending..." : "Send Request"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Quick Sourcing Actions */}
            <div className="grid grid-cols-1 gap-2">
              <Button
                variant="outline"
                className="py-5 font-semibold text-xs border-gray-300"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success("Catalog link copied to clipboard!");
                }}
              >
                <Copy className="mr-2 h-4 w-4 text-gray-500" />
                Share Catalog
              </Button>
            </div>
          </div>

          {/* Trust Badges */}
        </div>
      </div>

      {/* WHY CHOOSE */}
      {(productView as any)?.productHighlights && (productView as any)?.productHighlights.length > 0 && (
      <div className="mt-10">
        <h2 className="text-lg md:text-xl font-bold mb-4">Why Choose {productView.title}?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(productView as any).productHighlights.map((hl: any, idx: number) => {
            const IconList = [Shield, Star, Heart, CheckCircle, Zap, ThumbsUp, Award];
            const IconComponent = IconList[idx % IconList.length];
            return (
              <WhyCard
                key={`hl-${idx}`}
                icon={<IconComponent className="w-6 h-6" />}
                title={hl.title}
                desc={hl.description}
              />
            );
          })}
        </div>
      </div>
      )}

      {/* Enhanced Specifications */}
      {(() => {
        const customSpecs = (product as any)?.specifications?.filter((spec: any) => spec.key && spec.value) || [];
        const hasDims = Boolean(
          productView.specifications.dimensions.length ||
          productView.specifications.dimensions.width ||
          productView.specifications.dimensions.height
        );
        const hasSpecData = Boolean(productView.brand || productView.specifications.sku || customSpecs.length > 0 || hasDims);
        const hasFeatures = Boolean((productView as any)?.featuresAndBenefits?.length > 0);
        const hasCare = Boolean((productView as any)?.careInstructions?.length > 0);

        if (!hasSpecData && !hasFeatures && !hasCare) return null;

        return (
          <div className="space-y-4 mt-10">
            <h2 className="text-xl font-semibold">Product Specifications</h2>
            <Card className="p-4">
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 p-0">
                {/* Product Details */}
                {hasSpecData && (
                  <div className="border border-gray-200 rounded-xl overflow-hidden text-xs sm:text-sm">
                    <table className="w-full text-left border-collapse">
                      <tbody className="divide-y divide-gray-200">
                        {productView.brand && (
                          <tr>
                            <th className="w-2/5 bg-gray-50 px-4 py-2.5 font-semibold text-gray-600">Brand</th>
                            <td className="px-4 py-2.5 font-medium text-gray-900">{productView.brand}</td>
                          </tr>
                        )}
                        {productView.specifications.sku && (
                          <tr>
                            <th className="w-2/5 bg-gray-50 px-4 py-2.5 font-semibold text-gray-600">SKU</th>
                            <td className="px-4 py-2.5 font-mono text-gray-900">{productView.specifications.sku}</td>
                          </tr>
                        )}
                        {customSpecs.map((spec: any, index: number) => (
                          <tr key={index}>
                            <th className="w-2/5 bg-gray-50 px-4 py-2.5 font-semibold text-gray-600">{spec.key}</th>
                            <td className="px-4 py-2.5 font-medium text-gray-900">{spec.value}</td>
                          </tr>
                        ))}
                        {hasDims && (
                          <tr>
                            <th className="w-2/5 bg-gray-50 px-4 py-2.5 font-semibold text-gray-600">Dimensions</th>
                            <td className="px-4 py-2.5 font-medium text-gray-900">
                              {[
                                productView.specifications.dimensions.length && `${productView.specifications.dimensions.length}cm`,
                                productView.specifications.dimensions.width && `${productView.specifications.dimensions.width}cm`,
                                productView.specifications.dimensions.height && `${productView.specifications.dimensions.height}cm`,
                              ]
                                .filter(Boolean)
                                .join(" × ")}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

            {/* Features & Benefits + Care Instructions */}
            <div className="space-y-5">
              {(productView as any)?.featuresAndBenefits && (productView as any)?.featuresAndBenefits.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">Why Choose Us / Features & Benefits</h3>
                <ul className="space-y-3 text-sm">
                  {(productView as any).featuresAndBenefits.map((f: any, idx: number) => (
                    <li key={`feat-${idx}`}>
                      <span className="text-black">●</span> <b>{f.title}</b>
                      {f.description && <div className="text-gray-500">{f.description}</div>}
                    </li>
                  ))}
                </ul>
              </div>
              )}

              {(productView as any)?.careInstructions && (productView as any)?.careInstructions.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">Care Instructions</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  {(productView as any).careInstructions.map((c: string, idx: number) => (
                    <li key={`care-${idx}`}>{c}</li>
                  ))}
                </ul>
              </div>
              )}
            </div>
              </CardContent>
            </Card>
          </div>
        );
      })()}

      {/* Available Vouchers */}
      {/* <div className="w-full mx-auto mt-10">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <span className="text-xl">🔷</span> Available Vouchers
        </h2>

        <div className="space-y-3">
          {vouchers.map((voucher, idx) => (
            <Card key={idx} className="rounded-lg border border-gray-200">
              <div className="flex flex-col sm:flex-row justify-between">
                <div className="flex items-center flex-1 p-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${voucher.labelColor}`}>
                    {voucher.label}
                  </span>
                  <div className="ml-4">
                    <h3 className="font-semibold">{voucher.title}</h3>
                    <p className="text-gray-600 text-sm">{voucher.description}</p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-1">
                      <span>Min. purchase: {voucher.minPurchase}</span>
                      <span>⏳ Expires: {voucher.expires}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center p-4 w-full sm:w-32 border-t sm:border-t-0 sm:border-l border-gray-200 sm:border-dashed">
                  <span className="font-bold text-lg">{voucher.code}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-1 flex items-center gap-1"
                    onClick={() => {
                      navigator.clipboard.writeText(voucher.code);
                      toast.success('Code copied!');
                    }}
                  >
                    <Copy className="w-4 h-4" /> Copy
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div> */}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="w-full mx-auto mt-8">
          <h2 className="text-lg font-semibold mb-4">Related Products</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {relatedProducts.map((p: any) => {
              const transformedProduct = {
                _id: String(p._id || p.id),
                name: p.name,
                image: p.image || p.featuredImg,
                shopId: p.shopId,
                price: p.price,
                mrp: p.oldPrice || p.price,
              };
              return (
                <ProductCard key={p._id || p.id} product={transformedProduct} />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* --------- Helpers --------- */
function Stars({ value }: { value: number }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <div className="flex items-center">
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i < full || (i === full && half);
        return (
          <svg
            key={i}
            className={cn('w-4 h-4', filled ? 'text-yellow-500' : 'text-gray-300')}
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.802 2.036a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.802-2.036a1 1 0 00-1.175 0l-2.802 2.036c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.88 8.72c-.783-.57-.38-1.81.588-1.81H6.93a1 1 0 00.95-.69l1.07-3.292z" />
          </svg>
        );
      })}
    </div>
  );
}

function WhyCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="border rounded-xl p-5 text-center">
      <div className="mx-auto mb-2 w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
        {icon}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-gray-600 mt-1">{desc}</p>
    </div>
  );
}