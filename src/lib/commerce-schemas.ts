import { z } from "zod";
import { PRODUCT_CATEGORIES } from "@/lib/products";

export const productCategorySchema = z.enum(PRODUCT_CATEGORIES);

export const collectionSchema = z.object({
  id: z.string().min(2),
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().min(8),
  heroImage: z.string().min(1),
  published: z.boolean(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const productImageSchema = z.object({
  type: z.literal("image"),
  id: z.string().min(2),
  url: z.string().min(1),
  alt: z.string().min(2),
});

export const productVideoSchema = z.object({
  type: z.literal("video"),
  id: z.string().min(2),
  url: z.string().min(1),
  alt: z.string().min(2),
  posterUrl: z.string().min(1).optional(),
});

export const productMediaSchema = z.discriminatedUnion("type", [
  productImageSchema,
  productVideoSchema,
]);

export const productSchema = z.object({
  id: z.string().min(2),
  slug: z.string().min(2),
  name: z.string().min(2),
  price: z.number().int().positive(),
  category: productCategorySchema,
  collectionId: z.string().min(2),
  description: z.string().min(12),
  details: z.array(z.string().min(2)).min(1),
  sizeGuide: z.string().min(8),
  sizes: z.array(z.string().min(1)).min(1),
  gallery: z.array(productMediaSchema).min(1),
  tag: z.string().min(2).max(24).optional(),
  featured: z.boolean(),
  published: z.boolean(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const catalogSnapshotSchema = z.object({
  collections: z.array(collectionSchema),
  products: z.array(productSchema),
});

export const siteSettingsSchema = z.object({
  id: z.string().min(1),
  contactEmail: z.string().email(),
  contactPhone: z.string().min(4),
  contactAddress: z.string().min(6),
  newsletterHeading: z.string().min(2),
  newsletterDescription: z.string().min(8),
  updatedAt: z.string().min(1),
});

export const newsletterSubscriberSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const newsletterSubscribeSchema = z.object({
  email: z.string().email(),
});

export const cartItemSchema = z.object({
  productId: z.string().min(2),
  name: z.string().min(2),
  price: z.number().int().positive(),
  category: productCategorySchema,
  image: z.string().min(1),
  size: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
});

export const checkoutCustomerSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  address: z.string().min(6),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().min(2),
  notes: z.string().max(500).optional(),
});

export const checkoutPayloadSchema = z.object({
  customer: checkoutCustomerSchema,
  items: z.array(cartItemSchema).min(1),
});

export const adminImageUploadSchema = z.object({
  files: z
    .array(
      z.object({
        name: z.string().min(1),
        alt: z.string().min(1),
        dataUrl: z.string().startsWith("data:"),
      }),
    )
    .min(1),
});

export type CatalogSnapshotInput = z.infer<typeof catalogSnapshotSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CheckoutPayloadInput = z.infer<typeof checkoutPayloadSchema>;
export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
export type NewsletterSubscriberInput = z.infer<typeof newsletterSubscriberSchema>;
