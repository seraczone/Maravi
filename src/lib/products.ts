export const PRODUCT_CATEGORIES = ["Women", "Kids", "Mummy & Me", "Twinning"] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  heroImage: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  type: "image";
  id: string;
  url: string;
  alt: string;
}

export interface ProductVideo {
  type: "video";
  id: string;
  url: string;
  alt: string;
  posterUrl?: string;
}

export type ProductMedia = ProductImage | ProductVideo;

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  category: ProductCategory;
  collectionId: string;
  description: string;
  details: string[];
  sizeGuide: string;
  sizes: string[];
  gallery: ProductMedia[];
  tag?: string;
  featured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogSnapshot {
  collections: Collection[];
  products: Product[];
}

export interface CatalogResponse extends CatalogSnapshot {
  persistence: "seed" | "supabase";
}

export interface SiteSettings {
  id: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  newsletterHeading: string;
  newsletterDescription: string;
  updatedAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  category: ProductCategory;
  image: string;
  size: string;
  quantity: number;
}

export interface CheckoutCustomer {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  notes?: string;
}

export interface CheckoutPayload {
  customer: CheckoutCustomer;
  items: CartItem[];
}

export interface OrderSummary {
  id: string;
  status: "pending" | "paid" | "processing" | "cancelled";
  paymentStatus: "unpaid" | "paid" | "no_payment_required" | "unknown";
  subtotal: number;
  shippingFee: number;
  total: number;
  items: CartItem[];
  customer: CheckoutCustomer;
  createdAt: string;
  stripeSessionId?: string;
  emailSentAt?: string | null;
}

export interface AdminSessionResponse {
  authenticated: boolean;
  hasConfiguredAuth: boolean;
  persistence: CatalogResponse["persistence"];
  adminEmail?: string | null;
}

export interface CheckoutSessionResponse {
  orderId: string;
  sessionId: string;
  url: string;
}

export const FREE_DELIVERY_THRESHOLD = 150000;
export const STANDARD_DELIVERY_FEE = 5000;
export const CATALOG_QUERY_KEY = ["catalog"] as const;
export const ADMIN_CATALOG_QUERY_KEY = ["admin-catalog"] as const;
export const ADMIN_SESSION_QUERY_KEY = ["admin-session"] as const;
export const SITE_SETTINGS_QUERY_KEY = ["site-settings"] as const;
export const ADMIN_SITE_SETTINGS_QUERY_KEY = ["admin-site-settings"] as const;
export const ADMIN_NEWSLETTER_QUERY_KEY = ["admin-newsletter"] as const;

export const defaultSiteSettings: SiteSettings = {
  id: "default",
  contactEmail: "maravicollection2026@gmail.com",
  contactPhone: "Phone available on request",
  contactAddress: "Life Camp, Abuja, Nigeria",
  newsletterHeading: "Stay in touch",
  newsletterDescription:
    "Receive new drops, private previews and styling notes from the Maravi studio.",
  updatedAt: "2026-05-19T08:00:00.000Z",
};

function mediaPath(folder: string, file: string) {
  return `/catalog/${folder}/${file}`;
}

function image(id: string, folder: string, file: string, alt: string): ProductImage {
  return {
    type: "image",
    id,
    url: mediaPath(folder, file),
    alt,
  };
}

function video(
  id: string,
  folder: string,
  file: string,
  alt: string,
  posterFile?: string,
): ProductVideo {
  return {
    type: "video",
    id,
    url: mediaPath(folder, file),
    alt,
    posterUrl: posterFile ? mediaPath(folder, posterFile) : undefined,
  };
}

const signatureLinenId = "signature-linen";
const bossLadyCollectionId = "boss-lady-collection";
const holidayBestieCollectionId = "holiday-bestie-collection";
const miniMaraviId = "mini-maravi";

export const defaultCollections: Collection[] = [
  {
    id: signatureLinenId,
    name: "Signature Linen",
    slug: "signature-linen",
    description: "Softly structured dresses in grounded color, premium linen, and everyday polish.",
    heroImage: mediaPath("linen-maxi-dress", "01.jpg"),
    published: true,
    createdAt: "2026-05-18T08:00:00.000Z",
    updatedAt: "2026-05-18T08:00:00.000Z",
  },
  {
    id: bossLadyCollectionId,
    name: "Boss Lady Collection",
    slug: "boss-lady-collection",
    description:
      "Workwear-focused Maravi pieces with fluid volume, office ease, and confident lines.",
    heroImage: mediaPath("side-statement-dress", "01.jpg"),
    published: true,
    createdAt: "2026-05-18T08:05:00.000Z",
    updatedAt: "2026-05-18T08:05:00.000Z",
  },
  {
    id: holidayBestieCollectionId,
    name: "Holiday Bestie Collection",
    slug: "holiday-bestie-collection",
    description:
      "Two-piece dressing for solo styling, matching moments, and holiday plans with your people.",
    heroImage: mediaPath("holiday-bestie-set", "03.jpg"),
    published: true,
    createdAt: "2026-05-18T08:10:00.000Z",
    updatedAt: "2026-05-18T08:10:00.000Z",
  },
  {
    id: miniMaraviId,
    name: "Mini Maravi",
    slug: "mini-maravi",
    description:
      "Kidswear built for movement, play, and picture-ready moments without losing comfort.",
    heroImage: mediaPath("maravi-girls-edit", "01.jpg"),
    published: true,
    createdAt: "2026-05-18T08:15:00.000Z",
    updatedAt: "2026-05-18T08:15:00.000Z",
  },
];

export const products: Product[] = [
  {
    id: "linen-maxi-dress",
    slug: "linen-maxi-dress",
    name: "Linen Maxi Dress",
    price: 65000,
    category: "Women",
    collectionId: signatureLinenId,
    description:
      "A full-length linen dress with a soft button front and gathered tiers, made for comfortable movement and understated statement dressing.",
    details: [
      "Button front closure",
      "Tiered volume through the skirt",
      "Limited colorways",
      "Made to order in Abuja",
    ],
    sizeGuide:
      "Relaxed through the body with an easy fall from the waist. Choose your usual size for the intended drape.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    gallery: [
      image("linen-maxi-1", "linen-maxi-dress", "01.jpg", "Linen Maxi Dress in black"),
      image("linen-maxi-2", "linen-maxi-dress", "02.jpg", "Linen Maxi Dress in black side view"),
      image("linen-maxi-3", "linen-maxi-dress", "03.jpg", "Linen Maxi Dress in mustard"),
      image("linen-maxi-4", "linen-maxi-dress", "04.jpg", "Linen Maxi Dress in baby pink"),
    ],
    tag: "Limited",
    featured: true,
    published: true,
    createdAt: "2026-05-18T09:00:00.000Z",
    updatedAt: "2026-05-18T09:00:00.000Z",
  },
  {
    id: "refined-shirt-dress",
    slug: "refined-shirt-dress",
    name: "The Refined Shirt Dress",
    price: 68000,
    category: "Women",
    collectionId: bossLadyCollectionId,
    description:
      "A long linen shirt dress with quiet structure, gentle utility references, and colorways that move easily from work hours to weekend plans.",
    details: [
      "Full button front",
      "Relaxed shirt-dress line",
      "Custom color options",
      "Boss Lady Collection staple",
    ],
    sizeGuide:
      "Straight and easy through the body. Choose your regular size for a fluid fit or size up for extra room.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    gallery: [
      image("refined-shirt-1", "refined-shirt-dress", "01.jpg", "Refined Shirt Dress in orange"),
      image("refined-shirt-2", "refined-shirt-dress", "02.jpg", "Refined Shirt Dress in rust"),
      image("refined-shirt-3", "refined-shirt-dress", "03.jpg", "Refined Shirt Dress in berry"),
      image("refined-shirt-4", "refined-shirt-dress", "04.jpg", "Refined Shirt Dress in plum"),
      image("refined-shirt-5", "refined-shirt-dress", "05.jpg", "Refined Shirt Dress in dark grey"),
      image(
        "refined-shirt-6",
        "refined-shirt-dress",
        "06.jpg",
        "Refined Shirt Dress in neutral linen",
      ),
      image(
        "refined-shirt-7",
        "refined-shirt-dress",
        "07.jpg",
        "Refined Shirt Dress styled for daytime",
      ),
      image(
        "refined-shirt-8",
        "refined-shirt-dress",
        "08.jpg",
        "Refined Shirt Dress in burnt orange",
      ),
      video(
        "refined-shirt-9",
        "refined-shirt-dress",
        "09.mp4",
        "Refined Shirt Dress motion clip",
        "08.jpg",
      ),
    ],
    tag: "Bestseller",
    featured: true,
    published: true,
    createdAt: "2026-05-18T09:10:00.000Z",
    updatedAt: "2026-05-18T09:10:00.000Z",
  },
  {
    id: "side-statement-dress",
    slug: "side-statement-dress",
    name: "The Side Statement Dress",
    price: 68000,
    category: "Women",
    collectionId: bossLadyCollectionId,
    description:
      "A polished office-to-event dress with an off-set button line, smooth drape, and an elegant statement that stays comfortable all day.",
    details: [
      "Offset button statement",
      "Premium linen feel",
      "Fluid ankle-length finish",
      "Workwear-ready shape",
    ],
    sizeGuide:
      "Easy through the body with movement at the hem. Choose your usual size for the intended silhouette.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    gallery: [
      image(
        "side-statement-1",
        "side-statement-dress",
        "01.jpg",
        "Side Statement Dress front view",
      ),
      image(
        "side-statement-2",
        "side-statement-dress",
        "02.jpg",
        "Side Statement Dress with tablet styling",
      ),
      image(
        "side-statement-3",
        "side-statement-dress",
        "03.jpg",
        "Side Statement Dress full-length view",
      ),
      video(
        "side-statement-4",
        "side-statement-dress",
        "04.mp4",
        "Side Statement Dress motion clip",
        "01.jpg",
      ),
    ],
    tag: "New",
    featured: true,
    published: true,
    createdAt: "2026-05-18T09:20:00.000Z",
    updatedAt: "2026-05-18T09:20:00.000Z",
  },
  {
    id: "poise-set",
    slug: "poise-set",
    name: "The Poise Set",
    price: 80000,
    category: "Women",
    collectionId: bossLadyCollectionId,
    description:
      "A linen two-piece with clean lines, wide-leg ease, and the quiet confidence that makes getting dressed feel uncomplicated.",
    details: [
      "Two-piece set",
      "Wide-leg trouser",
      "Premium linen construction",
      "Available in all sizes",
    ],
    sizeGuide:
      "Relaxed through the shirt with ease at the trouser. Choose your usual size for a soft tailored finish.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    gallery: [
      image("poise-set-1", "poise-set", "01.jpg", "Poise Set in light grey"),
      image("poise-set-2", "poise-set", "02.jpg", "Poise Set standing view"),
      image("poise-set-3", "poise-set", "03.jpg", "Poise Set seated styling"),
      image("poise-set-4", "poise-set", "04.jpg", "Poise Set in cream and brown"),
      image("poise-set-5", "poise-set", "05.jpg", "Poise Set black and silver variant"),
      image("poise-set-6", "poise-set", "06.jpg", "Poise Set navy and silver variant"),
      image("poise-set-7", "poise-set", "07.jpg", "Poise Set cream and brown close view"),
      video("poise-set-8", "poise-set", "11.mp4", "Poise Set motion clip", "01.jpg"),
    ],
    tag: "Signature",
    featured: true,
    published: true,
    createdAt: "2026-05-18T09:30:00.000Z",
    updatedAt: "2026-05-18T09:30:00.000Z",
  },
  {
    id: "linen-two-piece",
    slug: "linen-two-piece",
    name: "The Linen Two-Piece",
    price: 75000,
    category: "Women",
    collectionId: holidayBestieCollectionId,
    description:
      "A mix-and-match two-piece built for comfort, movement, and everyday chic moments, whether you wear it tonal, dark, or soft pastel.",
    details: [
      "Two-piece set",
      "Relaxed shirt and trouser pairing",
      "Can be styled as separates",
      "Holiday Bestie Collection",
    ],
    sizeGuide:
      "Cut for ease across the shirt and trouser. Choose your regular size for a relaxed set fit.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    gallery: [
      image(
        "linen-two-piece-1",
        "holiday-bestie-set",
        "01.jpg",
        "Linen Two-Piece grey striped look",
      ),
      image(
        "linen-two-piece-2",
        "holiday-bestie-set",
        "02.jpg",
        "Linen Two-Piece alternate grey look",
      ),
      image(
        "linen-two-piece-3",
        "holiday-bestie-set",
        "06.jpg",
        "Linen Two-Piece in black and cream",
      ),
      image(
        "linen-two-piece-4",
        "holiday-bestie-set",
        "07.jpg",
        "Linen Two-Piece in black and black",
      ),
      image("linen-two-piece-5", "holiday-bestie-set", "10.jpg", "Linen Two-Piece in blush"),
      image("linen-two-piece-6", "holiday-bestie-set", "12.jpg", "Linen Two-Piece in yellow"),
      video(
        "linen-two-piece-7",
        "holiday-bestie-set",
        "13.mp4",
        "Linen Two-Piece motion clip",
        "01.jpg",
      ),
    ],
    featured: false,
    published: true,
    createdAt: "2026-05-18T09:40:00.000Z",
    updatedAt: "2026-05-18T09:40:00.000Z",
  },
  {
    id: "denim-two-piece",
    slug: "denim-two-piece",
    name: "The Denim Two-Piece",
    price: 75000,
    category: "Women",
    collectionId: holidayBestieCollectionId,
    description:
      "A denim-toned shirt-and-trouser pairing with a relaxed finish, clean shape, and just enough structure to keep it polished.",
    details: [
      "Two-piece set",
      "Soft structured fabric",
      "Relaxed shirt silhouette",
      "Holiday styling favorite",
    ],
    sizeGuide:
      "Easy fit through the shirt and trouser. Choose your usual size for the intended relaxed shape.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    gallery: [
      image("denim-two-piece-1", "denim-bestie-set", "01.jpg", "Denim Two-Piece in chambray blue"),
      image("denim-two-piece-2", "denim-bestie-set", "02.jpg", "Denim Two-Piece side profile"),
    ],
    featured: false,
    published: true,
    createdAt: "2026-05-18T09:50:00.000Z",
    updatedAt: "2026-05-18T09:50:00.000Z",
  },
  {
    id: "holiday-bestie-set",
    slug: "holiday-bestie-set",
    name: "Holiday Bestie Set",
    price: 75000,
    category: "Twinning",
    collectionId: holidayBestieCollectionId,
    description:
      "Matching energy for you and your person, built around easy linen sets that still look strong when styled apart.",
    details: [
      "Styled for matching moments",
      "Two-piece set silhouette",
      "Holiday Bestie Collection favorite",
      "Solo pieces also available",
    ],
    sizeGuide:
      "Each order is sized as a single set. Choose your regular size for a relaxed shirt and easy trouser fit.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    gallery: [
      image("holiday-bestie-1", "holiday-bestie-set", "03.jpg", "Holiday Bestie Set black duo"),
      image(
        "holiday-bestie-2",
        "holiday-bestie-set",
        "04.jpg",
        "Holiday Bestie Set black and silver duo",
      ),
      image("holiday-bestie-3", "holiday-bestie-set", "05.jpg", "Holiday Bestie Set red duo"),
      image(
        "holiday-bestie-4",
        "holiday-bestie-set",
        "08.jpg",
        "Holiday Bestie Set monochrome duo",
      ),
      image("holiday-bestie-5", "holiday-bestie-set", "09.jpg", "Holiday Bestie Set studio duo"),
      image("holiday-bestie-6", "holiday-bestie-set", "11.jpg", "Holiday Bestie Set pastel duo"),
    ],
    tag: "Twinning",
    featured: true,
    published: true,
    createdAt: "2026-05-18T10:00:00.000Z",
    updatedAt: "2026-05-18T10:00:00.000Z",
  },
  {
    id: "poise-twinning-edit",
    slug: "poise-twinning-edit",
    name: "The Poise Twinning Edit",
    price: 80000,
    category: "Twinning",
    collectionId: bossLadyCollectionId,
    description:
      "A coordinated take on the Poise line for matching moments, pairing clean tailoring with complementary neutral palettes.",
    details: [
      "Built from the Poise set family",
      "Two-person styling edit",
      "Soft neutral palette",
      "Made to order",
    ],
    sizeGuide:
      "Choose the size that fits the main wearer. Matching styling across the edit remains relaxed and easy.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    gallery: [
      image("poise-twinning-1", "poise-set", "08.jpg", "Poise Twinning Edit by the window"),
      image("poise-twinning-2", "poise-set", "09.jpg", "Poise Twinning Edit standing duo"),
      image("poise-twinning-3", "poise-set", "10.jpg", "Poise Twinning Edit black and silver duo"),
    ],
    tag: "Twinning",
    featured: false,
    published: true,
    createdAt: "2026-05-18T10:10:00.000Z",
    updatedAt: "2026-05-18T10:10:00.000Z",
  },
  {
    id: "denim-shirt-dress",
    slug: "denim-shirt-dress",
    name: "Denim Shirt Dress",
    price: 40000,
    category: "Women",
    collectionId: signatureLinenId,
    description:
      "A short-sleeve shirt dress with a clean front, easy length, and a simple day shape that can be styled casual or polished.",
    details: [
      "Short-sleeve shirt-dress silhouette",
      "Button front finish",
      "Easy day-to-weekend styling",
      "Made for repeat wear",
    ],
    sizeGuide:
      "Comfortable through the body with a straight easy line. Choose your regular size for the intended fit.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    gallery: [
      image("denim-shirt-dress-1", "mini-shirt-dress", "01.jpg", "Denim Shirt Dress in blue"),
    ],
    featured: false,
    published: true,
    createdAt: "2026-05-18T10:15:00.000Z",
    updatedAt: "2026-05-18T10:15:00.000Z",
  },
  {
    id: "maravi-girls-dress",
    slug: "maravi-girls-dress",
    name: "Maravi Girls Dress",
    price: 40000,
    category: "Kids",
    collectionId: miniMaraviId,
    description:
      "A soft blue girls dress with a neat button front and playful ease, designed for movement, dress-up moments, and repeat wear.",
    details: [
      "Button front detail",
      "Soft day-dress silhouette",
      "Comfort-first fit",
      "Mini Maravi favorite",
    ],
    sizeGuide:
      "Choose by age for the best fit. Size up if you want extra room for growth and layering.",
    sizes: ["2Y", "4Y", "6Y", "8Y", "10Y"],
    gallery: [image("maravi-girls-1", "maravi-girls-edit", "01.jpg", "Maravi Girls Dress in blue")],
    tag: "Kids",
    featured: false,
    published: true,
    createdAt: "2026-05-18T10:20:00.000Z",
    updatedAt: "2026-05-18T10:20:00.000Z",
  },
  {
    id: "maravi-boys-court-set",
    slug: "maravi-boys-court-set",
    name: "Maravi Boys Court Set",
    price: 50000,
    category: "Twinning",
    collectionId: miniMaraviId,
    description:
      "A sporty coordinated boys set built for movement, outdoor play, and camera-ready twinning without losing comfort.",
    details: [
      "Shirt and shorts styling",
      "Color-blocked finish",
      "Outdoor-play friendly",
      "Mini Maravi twinning look",
    ],
    sizeGuide:
      "Choose by the child's current age bracket. Size up when between sizes for easier movement and longer wear.",
    sizes: ["4Y", "6Y", "8Y", "10Y", "12Y"],
    gallery: [
      image(
        "maravi-boys-1",
        "maravi-boys-court-set",
        "01.jpg",
        "Maravi Boys Court Set smiling duo",
      ),
      image(
        "maravi-boys-2",
        "maravi-boys-court-set",
        "02.jpg",
        "Maravi Boys Court Set action pose",
      ),
    ],
    tag: "Twinning",
    featured: true,
    published: true,
    createdAt: "2026-05-18T10:30:00.000Z",
    updatedAt: "2026-05-18T10:30:00.000Z",
  },
];

export const defaultCatalog: CatalogSnapshot = {
  collections: defaultCollections,
  products,
};

export function formatPrice(n: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(n);
}

export function isVideoMedia(media: ProductMedia): media is ProductVideo {
  return media.type === "video";
}

export function getPrimaryMedia(product: Product) {
  return product.gallery[0] ?? null;
}

export function getMediaPreviewUrl(media: ProductMedia) {
  return isVideoMedia(media) ? (media.posterUrl ?? media.url) : media.url;
}

export function getPrimaryImage(product: Product) {
  const firstImage = product.gallery.find((media) => media.type === "image");
  if (firstImage) {
    return firstImage.url;
  }

  const firstMedia = getPrimaryMedia(product);
  return firstMedia ? getMediaPreviewUrl(firstMedia) : "";
}

export function getPublishedProducts(input: Product[]) {
  return input.filter((product) => product.published);
}

export function getCollectionMap(collections: Collection[]) {
  return new Map(collections.map((collection) => [collection.id, collection]));
}

export function sortProductsNewestFirst(input: Product[]) {
  return [...input].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function buildCollectionName(collectionId: string, collections: Collection[]) {
  return collections.find((collection) => collection.id === collectionId)?.name ?? "Unassigned";
}

const PRODUCT_DETAIL_GALLERY_ALLOWLIST: Partial<Record<Product["id"], string[]>> = {
  "refined-shirt-dress": [
    "refined-shirt-1",
    "refined-shirt-2",
    "refined-shirt-8",
    "refined-shirt-9",
  ],
  "poise-set": ["poise-set-1", "poise-set-2", "poise-set-3", "poise-set-8"],
  "linen-two-piece": ["linen-two-piece-1", "linen-two-piece-2", "linen-two-piece-7"],
};

export function curateProductGallery(productId: Product["id"], gallery: ProductMedia[]) {
  const allowedIds = PRODUCT_DETAIL_GALLERY_ALLOWLIST[productId];
  if (!allowedIds?.length) {
    return gallery;
  }

  const curated = gallery.filter((media) => allowedIds.includes(media.id));
  return curated.length > 0 ? curated : gallery;
}

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function calculateCartSubtotal(items: CartItem[]) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}

export function calculateShippingFee(subtotal: number) {
  if (subtotal === 0) return 0;
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
}

export function calculateOrderTotal(items: CartItem[]) {
  const subtotal = calculateCartSubtotal(items);
  const shippingFee = calculateShippingFee(subtotal);
  return {
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
  };
}
