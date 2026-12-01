import { z } from "zod";

// brandAndCategories validation
const brandAndCategoryZodSchema = z.object({
  brand: z.string().optional(),
  categories: z
    .array(z.string({ error: () => "Category ID must be a string!" }))
    .min(1, { message: "At least one category is required!" }),
  tags: z
    .array(z.string({ error: () => "Tag ID must be a string!" }))
    .optional(),
});

// description validation
const descriptionZodSchema = z.object({
  name: z.string({
    error: () => "Name is required!",
  }),
  slug: z.string().optional(),
  unit: z.string({
    error: () => "Unit is required!",
  }),
  description: z.string({
    error: () => "A small description is required!",
  }),
  status: z.enum(["publish", "draft"], { message: "Custom error message" }),
});

// external product validation
const externalZodSchema = z.object({
  productUrl: z.string().optional(),
  buttonLabel: z.string().optional(),
});

// productInfo validation for B2B
const productInfoZodSchema = z.object({
  sku: z.string().optional(),
  moq: z.number({
    error: () => "Minimum Order Quantity (MOQ) is required!",
  }).min(1, "MOQ must be at least 1"),
  supplyCapacity: z.string().optional(),
  sampleAvailable: z.boolean().optional(),
  customizationAvailable: z.boolean().optional(),
  countryOfOrigin: z.string().optional(),
  leadTime: z.string().optional(),
  width: z.string().optional(),
  height: z.string().optional(),
  length: z.string().optional(),
  weight: z.string().optional(),
  packagingDetails: z.string().optional(),

  // B2B Pricing Fields
  price: z.number().optional().nullable(),
  currency: z.enum(["BDT", "USD"]).optional().default("BDT"),
  priceUnit: z.string().optional().default("Piece"),
  showPrice: z.boolean().optional().default(true),
  negotiable: z.boolean().optional().default(false),

  // Optional legacy fields for form compatibility
  salePrice: z.number().optional().default(0),
  wholeSalePrice: z.number().optional().default(0),
  quantity: z.number().optional().default(0),
  isDigital: z.boolean().optional(),
  digital: z.string().optional(),
  isExternal: z.boolean().optional(),
  external: externalZodSchema.optional(),
  status: z
    .enum(["draft", "publish", "low-quantity"], {
      message: "Status must be 'draft', 'publish', or 'low-quantity'",
    })
    .optional(),
});

const attributeZodSchema = z.object({
  name: z.string(),
  values: z.array(z.string()),
});

const variantInfoZodSchema = z.object({
  attributes: z.record(z.string(), z.string()),
  sku: z.string().optional(),
  image: z.string().optional(),
  price: z.number().optional().default(0),
  salePrice: z.number().optional().default(0),
  quantity: z.number().optional().default(0),
});
// commission validation
// Main Product Validation
export const createProductZodSchema = z.object({
  shopId: z.string().optional(),
  video: z.string().optional(),
  brandAndCategories: brandAndCategoryZodSchema,
  description: descriptionZodSchema,
  productType: z.enum(["simple", "variable"], {
    message: "Product type must be 'simple' or 'variable'",
  }),
  productInfo: productInfoZodSchema,
  specifications: z.any(),
  commission: z.object({
    regularType: z.enum(["percentage", "fixed"]).optional().default("percentage"),
    regularValue: z.number().optional().default(0),
    retailType: z.enum(["percentage", "fixed"]).optional().default("percentage"),
    retailValue: z.number().optional().default(0),
  }).optional(),
  isFeatured: z.boolean().optional(),
  isTopProduct: z.boolean().optional(),
  sortOrder: z.number().optional(),
  relatedProducts: z.array(z.string()).optional(),
  attributes: z.array(attributeZodSchema).optional(),
  variants: z.array(variantInfoZodSchema).optional(),
  productHighlights: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
  featuresAndBenefits: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
  careInstructions: z.array(z.string()).optional(),
});

export const updateProductZodSchema = z.object({
  shopId: z.string().optional(),
  // featuredImg: z.string().url('Invalid feature image URL!').optional(),
  // gallery: z
  //   .array(z.string().url('Invalid gallery image URL!'))
  //   .min(1, { message: 'At least one gallery image is required!' })
  //   .optional(),
  video: z.string().optional(),
  brandAndCategories: brandAndCategoryZodSchema,
  description: descriptionZodSchema,
  productType: z.enum(["simple", "variable"], {
    message: "Product type must be 'simple' or 'variable'",
  }),
  productInfo: productInfoZodSchema,
  specifications: z.any(),
  commission: z.object({
    regularType: z.enum(["percentage", "fixed"]).optional().default("percentage"),
    regularValue: z.number().optional().default(0),
    retailType: z.enum(["percentage", "fixed"]).optional().default("percentage"),
    retailValue: z.number().optional().default(0),
  }).optional(),
  isFeatured: z.boolean().optional(),
  isTopProduct: z.boolean().optional(),
  sortOrder: z.number().optional(),
  relatedProducts: z.array(z.string()).optional(),
  attributes: z.array(attributeZodSchema).optional(),
  variants: z.array(variantInfoZodSchema).optional(),
  productHighlights: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
  featuresAndBenefits: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
  careInstructions: z.array(z.string()).optional(),
});

export const createCategoryZodSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().optional(),
  details: z.string().optional(),
  icon: z
    .object({
      name: z.string().optional(),
      url: z.string().url().optional(),
    })
    .optional(),
  subCategories: z
    .array(
      z.string({ error: () => ({ message: "Category ID must be a string!" }) })
    )
    .min(1, { message: "At least one category is required!" }),
});
