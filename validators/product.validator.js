const { z } = require("zod");

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

const cloudinaryUrl = z
  .string()
  .trim()
  .max(500)
  .url("Invalid image URL")
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
    } catch {
      return false;
    }
  }, "Images must be uploaded to Cloudinary");

const productBase = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().toLowerCase().regex(slugPattern, "Invalid slug").optional(),
  author: z.string().trim().min(1).max(120),
  description: z.string().trim().max(3000).default(""),
  highlights: z.array(z.string().trim().min(1).max(200)).max(8).default([]),
  category: z.object({
    slug: z.string().trim().toLowerCase().regex(slugPattern, "Invalid category slug"),
    label: z.string().trim().min(1).max(60),
  }),
  language: z.string().trim().min(1).max(40).default("English"),
  firstPublished: z.coerce.number().int().min(1000).max(2100).optional(),
  pages: z.coerce.number().int().min(1).max(20000).optional(),
  publisher: z.string().trim().max(120).optional(),
  isbn: z.string().trim().max(30).optional(),
  price: z.coerce.number().min(0),
  oldPrice: z.coerce.number().min(0).nullable().optional(),
  stock: z.coerce.number().int().min(0).max(1000000),
  rating: z.coerce.number().min(0).max(5).default(0),
  badge: z.string().trim().max(20).default(""),
  cover: z.string().trim().max(300).default(""),
  accent: z.string().trim().max(50).default(""),
  text: z.string().trim().max(50).default(""),
  images: z
    .array(cloudinaryUrl)
    .min(1, "Upload at least 1 photo")
    .max(4, "You can upload at most 4 photos"),
  isActive: z.boolean().default(true),
});

const createProductSchema = productBase.refine(
  (value) => value.oldPrice == null || value.oldPrice > value.price,
  { message: "oldPrice must be greater than price", path: ["oldPrice"] }
);

const updateProductSchema = productBase
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field to update",
  });

const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().toLowerCase().max(60).optional(),
  sort: z
    .enum(["featured", "newest", "price-asc", "price-desc", "rating"])
    .default("featured"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStock: z.enum(["true", "false"]).optional(),
});

const idParamSchema = z.object({ id: objectId });

module.exports = {
  createProductSchema,
  updateProductSchema,
  listQuerySchema,
  idParamSchema,
};