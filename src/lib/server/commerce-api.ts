import {
  adminImageUploadSchema,
  catalogSnapshotSchema,
  checkoutPayloadSchema,
  newsletterSubscribeSchema,
  siteSettingsSchema,
} from "@/lib/commerce-schemas";
import {
  calculateOrderTotal,
  curateProductGallery,
  defaultCatalog,
  defaultSiteSettings,
  formatPrice,
  getPrimaryImage,
  getPublishedProducts,
  slugify,
  sortProductsNewestFirst,
  type AdminSessionResponse,
  type CatalogResponse,
  type CatalogSnapshot,
  type CartItem,
  type CheckoutCustomer,
  type CheckoutPayload,
  type CheckoutSessionResponse,
  type Collection,
  type OrderSummary,
  type Product,
  type ProductImage,
  type ProductMedia,
  type NewsletterSubscriber,
  type SiteSettings,
} from "@/lib/products";
import { getServerEnv } from "@/lib/server/env";
import {
  PRODUCT_IMAGES_BUCKET,
  getSupabaseAdminEmail,
  getSupabaseServiceClient,
  requireAdminUser,
} from "@/lib/server/supabase";

type PersistenceMode = CatalogResponse["persistence"];

type CollectionRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  hero_image: string;
  published: boolean;
  created_at: string;
  updated_at: string;
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  price: number;
  category: Product["category"];
  collection_id: string;
  description: string;
  details_json: string[] | string;
  size_guide: string;
  sizes_json: string[] | string;
  gallery_json: Product["gallery"] | string;
  tag: string | null;
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
};

type OrderRow = {
  id: string;
  stripe_session_id: string | null;
  status: OrderSummary["status"];
  payment_status: OrderSummary["paymentStatus"];
  subtotal: number;
  shipping_fee: number;
  total: number;
  items_json: CartItem[] | string;
  customer_json: CheckoutCustomer | string;
  email_sent_at: string | null;
  created_at: string;
  updated_at: string;
};

type SiteSettingsRow = {
  id: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  newsletter_heading: string;
  newsletter_description: string;
  updated_at: string;
};

type NewsletterSubscriberRow = {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
};

type StripeCheckoutSession = {
  id: string;
  url: string;
  status?: string;
  payment_status?: OrderSummary["paymentStatus"];
  amount_subtotal?: number;
  amount_total?: number;
  customer_details?: {
    email?: string;
    name?: string;
    phone?: string;
    address?: {
      line1?: string;
      line2?: string;
      city?: string;
      state?: string;
      country?: string;
    };
  };
  shipping_details?: {
    name?: string;
    phone?: string;
    address?: {
      line1?: string;
      line2?: string;
      city?: string;
      state?: string;
      country?: string;
    };
  };
  metadata?: Record<string, string>;
  client_reference_id?: string;
};

type StripeLineItem = {
  description?: string;
  quantity?: number;
  amount_total?: number;
};

type UploadedImageInput = {
  alt: string;
  dataUrl: string;
  name: string;
};

const MISSING_SCHEMA_MESSAGE =
  "Supabase schema is missing. Run supabase/schema.sql in the Supabase SQL editor first.";

const LEGACY_COLLECTION_IDS = new Set([
  "signature-denim",
  "occasion-edit",
  "mini-maravi",
  "twinning-edit",
]);

const LEGACY_PRODUCT_IDS = new Set([
  "wide-leg",
  "refined-shirt",
  "sade-statement",
  "boss-set",
  "poise-jumpsuit",
  "power-pleat",
  "mini-pinafore",
  "kids-set",
  "mummy-twin",
  "denim-blazer",
]);

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function json(data: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...init?.headers,
    },
  });
}

function errorResponse(message: string, status = 400) {
  return json({ message }, { status });
}

function parseJsonField<T>(value: T | string, fallback: T): T {
  if (typeof value !== "string") {
    return value;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function normalizeGallery(value: Product["gallery"]) {
  return value.map((entry, index) => {
    if ("type" in entry && (entry.type === "image" || entry.type === "video")) {
      return entry;
    }

    const legacyImage = entry as { id?: string; url?: string; alt?: string };
    return {
      type: "image",
      id: legacyImage.id ?? `image-${index + 1}`,
      url: legacyImage.url ?? "",
      alt: legacyImage.alt ?? `Gallery image ${index + 1}`,
    } satisfies ProductMedia;
  });
}

function isMissingSchemaError(error: unknown) {
  if (!error) return false;
  if (error instanceof Error) {
    return (
      error.message === MISSING_SCHEMA_MESSAGE || isMissingSchemaError({ message: error.message })
    );
  }

  if (typeof error !== "object") return false;
  const fields = error as { code?: string; message?: string };
  return (
    fields.code === "42P01" ||
    fields.message?.toLowerCase().includes("relation") === true ||
    fields.message?.toLowerCase().includes("does not exist") === true ||
    fields.message === MISSING_SCHEMA_MESSAGE
  );
}

function normalizeSupabaseError(error: unknown) {
  if (isMissingSchemaError(error)) {
    return new Error(MISSING_SCHEMA_MESSAGE);
  }

  if (error instanceof Error) {
    return error;
  }

  if (error && typeof error === "object" && "message" in error) {
    return new Error(String((error as { message: unknown }).message));
  }

  return new Error("Unexpected Supabase error");
}

function assertNoSupabaseError(error: unknown) {
  if (error) {
    throw normalizeSupabaseError(error);
  }
}

function mapCollectionRow(row: CollectionRow): Collection {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    heroImage: row.hero_image,
    published: Boolean(row.published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    price: Number(row.price),
    category: row.category,
    collectionId: row.collection_id,
    description: row.description,
    details: parseJsonField(row.details_json, [] as string[]),
    sizeGuide: row.size_guide,
    sizes: parseJsonField(row.sizes_json, [] as string[]),
    gallery: curateProductGallery(
      row.id,
      normalizeGallery(parseJsonField(row.gallery_json, [] as Product["gallery"])),
    ),
    tag: row.tag ?? undefined,
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSiteSettingsRow(row: SiteSettingsRow): SiteSettings {
  return {
    id: row.id,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone,
    contactAddress: row.contact_address,
    newsletterHeading: row.newsletter_heading,
    newsletterDescription: row.newsletter_description,
    updatedAt: row.updated_at,
  };
}

function mapNewsletterSubscriberRow(row: NewsletterSubscriberRow): NewsletterSubscriber {
  return {
    id: row.id,
    email: row.email,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapOrderRow(row: OrderRow): OrderSummary {
  return {
    id: row.id,
    status: row.status,
    paymentStatus: row.payment_status,
    subtotal: Number(row.subtotal),
    shippingFee: Number(row.shipping_fee),
    total: Number(row.total),
    items: parseJsonField(row.items_json, [] as CartItem[]),
    customer: parseJsonField(row.customer_json, {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      country: "",
      notes: "",
    } satisfies CheckoutCustomer),
    createdAt: row.created_at,
    stripeSessionId: row.stripe_session_id ?? undefined,
    emailSentAt: row.email_sent_at,
  };
}

function toSiteSettingsRow(settings: SiteSettings): SiteSettingsRow {
  return {
    id: settings.id,
    contact_email: settings.contactEmail,
    contact_phone: settings.contactPhone,
    contact_address: settings.contactAddress,
    newsletter_heading: settings.newsletterHeading,
    newsletter_description: settings.newsletterDescription,
    updated_at: settings.updatedAt,
  };
}

function toCollectionRow(collection: Collection): CollectionRow {
  return {
    id: collection.id,
    name: collection.name,
    slug: collection.slug,
    description: collection.description,
    hero_image: collection.heroImage,
    published: collection.published,
    created_at: collection.createdAt,
    updated_at: collection.updatedAt,
  };
}

function toProductRow(product: Product): ProductRow {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    category: product.category,
    collection_id: product.collectionId,
    description: product.description,
    details_json: product.details,
    size_guide: product.sizeGuide,
    sizes_json: product.sizes,
    gallery_json: product.gallery,
    tag: product.tag ?? null,
    featured: product.featured,
    published: product.published,
    created_at: product.createdAt,
    updated_at: product.updatedAt,
  };
}

function toOrderRow(order: OrderSummary): OrderRow {
  const now = new Date().toISOString();
  return {
    id: order.id,
    stripe_session_id: order.stripeSessionId ?? null,
    status: order.status,
    payment_status: order.paymentStatus,
    subtotal: order.subtotal,
    shipping_fee: order.shippingFee,
    total: order.total,
    items_json: order.items,
    customer_json: order.customer,
    email_sent_at: order.emailSentAt ?? null,
    created_at: order.createdAt,
    updated_at: now,
  };
}

function getHasConfiguredSupabase(source: unknown) {
  const env = getServerEnv(source);
  return Boolean(
    env.SUPABASE_URL &&
    env.SUPABASE_ANON_KEY &&
    env.SUPABASE_SERVICE_ROLE_KEY &&
    env.SUPABASE_ADMIN_EMAIL,
  );
}

async function ensureCatalogSeeded(source: unknown) {
  const supabase = getSupabaseServiceClient(source);
  const [
    { count, error: countError },
    { data: collections, error: collectionsError },
    { data: products, error: productsError },
  ] = await Promise.all([
    supabase.from("collections").select("id", {
      count: "exact",
      head: true,
    }),
    supabase.from("collections").select("id"),
    supabase.from("products").select("id"),
  ]);
  assertNoSupabaseError(countError);
  assertNoSupabaseError(collectionsError);
  assertNoSupabaseError(productsError);

  if ((count ?? 0) === 0) {
    await replaceCatalog(source, defaultCatalog);
    return;
  }

  const collectionIds = new Set((collections ?? []).map((row) => row.id));
  const productIds = new Set((products ?? []).map((row) => row.id));
  const isLegacyCatalog =
    collectionIds.size > 0 &&
    productIds.size > 0 &&
    [...collectionIds].every((id) => LEGACY_COLLECTION_IDS.has(id)) &&
    [...productIds].every((id) => LEGACY_PRODUCT_IDS.has(id));

  if (isLegacyCatalog) {
    await replaceCatalog(source, defaultCatalog);
  }
}

async function readCatalogSnapshot(
  source: unknown,
  options?: { allowSeedFallback?: boolean },
): Promise<{ snapshot: CatalogSnapshot; persistence: PersistenceMode }> {
  if (!getHasConfiguredSupabase(source)) {
    if (options?.allowSeedFallback) {
      return { snapshot: clone(defaultCatalog), persistence: "seed" };
    }
    throw new Error("Supabase environment variables are not configured");
  }

  const supabase = getSupabaseServiceClient(source);

  try {
    await ensureCatalogSeeded(source);

    const [
      { data: collections, error: collectionsError },
      { data: products, error: productsError },
    ] = await Promise.all([
      supabase
        .from("collections")
        .select("*")
        .order("created_at", { ascending: false })
        .order("name", { ascending: true }),
      supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false })
        .order("name", { ascending: true }),
    ]);

    assertNoSupabaseError(collectionsError);
    assertNoSupabaseError(productsError);

    return {
      snapshot: {
        collections: (collections ?? []).map((row) => mapCollectionRow(row as CollectionRow)),
        products: (products ?? []).map((row) => mapProductRow(row as ProductRow)),
      },
      persistence: "supabase",
    };
  } catch (error) {
    if (options?.allowSeedFallback && isMissingSchemaError(error)) {
      return { snapshot: clone(defaultCatalog), persistence: "seed" };
    }

    throw normalizeSupabaseError(error);
  }
}

async function replaceCatalog(source: unknown, snapshot: CatalogSnapshot) {
  const supabase = getSupabaseServiceClient(source);

  const deleteProducts = await supabase.from("products").delete().neq("id", "");
  assertNoSupabaseError(deleteProducts.error);

  const deleteCollections = await supabase.from("collections").delete().neq("id", "");
  assertNoSupabaseError(deleteCollections.error);

  if (snapshot.collections.length > 0) {
    const insertedCollections = await supabase
      .from("collections")
      .insert(snapshot.collections.map(toCollectionRow));
    assertNoSupabaseError(insertedCollections.error);
  }

  if (snapshot.products.length > 0) {
    const insertedProducts = await supabase
      .from("products")
      .insert(snapshot.products.map(toProductRow));
    assertNoSupabaseError(insertedProducts.error);
  }
}

async function readCatalogResponse(
  source: unknown,
  includeUnpublished: boolean,
  options?: { allowSeedFallback?: boolean },
) {
  const { snapshot, persistence } = await readCatalogSnapshot(source, options);

  return {
    collections: snapshot.collections.filter(
      (collection) => includeUnpublished || collection.published,
    ),
    products: sortProductsNewestFirst(
      includeUnpublished ? snapshot.products : getPublishedProducts(snapshot.products),
    ),
    persistence,
  } satisfies CatalogResponse;
}

async function readSiteSettings(source: unknown, options?: { allowSeedFallback?: boolean }) {
  if (!getHasConfiguredSupabase(source)) {
    return clone(defaultSiteSettings);
  }

  const supabase = getSupabaseServiceClient(source);

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", defaultSiteSettings.id)
      .maybeSingle();
    assertNoSupabaseError(error);

    if (!data) {
      return clone(defaultSiteSettings);
    }

    return mapSiteSettingsRow(data as SiteSettingsRow);
  } catch (error) {
    if (options?.allowSeedFallback && isMissingSchemaError(error)) {
      return clone(defaultSiteSettings);
    }

    throw normalizeSupabaseError(error);
  }
}

async function saveSiteSettings(source: unknown, settings: SiteSettings) {
  const supabase = getSupabaseServiceClient(source);
  const payload = siteSettingsSchema.parse({
    ...settings,
    id: defaultSiteSettings.id,
    updatedAt: new Date().toISOString(),
  }) satisfies SiteSettings;

  const { error } = await supabase.from("site_settings").upsert(toSiteSettingsRow(payload), {
    onConflict: "id",
  });
  assertNoSupabaseError(error);

  return payload;
}

async function subscribeNewsletter(source: unknown, email: string) {
  const supabase = getSupabaseServiceClient(source);
  const normalizedEmail = email.trim().toLowerCase();
  const timestamp = new Date().toISOString();

  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .upsert(
      {
        email: normalizedEmail,
        updated_at: timestamp,
      },
      {
        onConflict: "email",
      },
    )
    .select("*")
    .single();
  assertNoSupabaseError(error);

  return mapNewsletterSubscriberRow(data as NewsletterSubscriberRow);
}

async function listNewsletterSubscribers(source: unknown) {
  const supabase = getSupabaseServiceClient(source);
  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .select("*")
    .order("created_at", { ascending: false });
  assertNoSupabaseError(error);

  return (data ?? []).map((row) => mapNewsletterSubscriberRow(row as NewsletterSubscriberRow));
}

async function deleteNewsletterSubscriber(source: unknown, subscriberId: string) {
  const supabase = getSupabaseServiceClient(source);
  const { error } = await supabase.from("newsletter_subscribers").delete().eq("id", subscriberId);
  assertNoSupabaseError(error);
}

async function upsertOrder(source: unknown, order: OrderSummary) {
  const supabase = getSupabaseServiceClient(source);
  const { error } = await supabase.from("orders").upsert(toOrderRow(order), {
    onConflict: "id",
  });
  assertNoSupabaseError(error);
}

async function getOrderById(source: unknown, orderId: string) {
  const supabase = getSupabaseServiceClient(source);
  const { data, error } = await supabase.from("orders").select("*").eq("id", orderId).maybeSingle();
  assertNoSupabaseError(error);
  return data ? mapOrderRow(data as OrderRow) : null;
}

async function getOrderBySessionId(source: unknown, sessionId: string) {
  const supabase = getSupabaseServiceClient(source);
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("stripe_session_id", sessionId)
    .maybeSingle();
  assertNoSupabaseError(error);
  return data ? mapOrderRow(data as OrderRow) : null;
}

function appendFormValue(params: URLSearchParams, prefix: string, value: unknown): void {
  if (value === undefined || value === null) return;

  if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      appendFormValue(params, `${prefix}[${index}]`, entry);
    });
    return;
  }

  if (typeof value === "object") {
    for (const [key, nestedValue] of Object.entries(value)) {
      appendFormValue(params, `${prefix}[${key}]`, nestedValue);
    }
    return;
  }

  params.append(prefix, String(value));
}

async function stripeRequest<T>(
  source: unknown,
  path: string,
  init?: { method?: "GET" | "POST"; body?: Record<string, unknown> },
) {
  const env = getServerEnv(source);
  if (!env.STRIPE_SECRET_KEY) {
    throw new Error("Stripe is not configured");
  }

  const url = new URL(path, "https://api.stripe.com");
  const requestInit: RequestInit = {
    method: init?.method ?? "GET",
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
    },
  };

  if (init?.body) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(init.body)) {
      appendFormValue(params, key, value);
    }

    requestInit.body = params.toString();
    requestInit.headers = {
      ...requestInit.headers,
      "content-type": "application/x-www-form-urlencoded",
    };
  }

  const response = await fetch(url, requestInit);
  const payload = (await response.json()) as T & { error?: { message?: string } };

  if (!response.ok) {
    throw new Error(payload.error?.message ?? "Stripe request failed");
  }

  return payload;
}

async function createStripeCheckoutSession(
  source: unknown,
  request: Request,
  payload: CheckoutPayload,
) {
  const { snapshot } = await readCatalogSnapshot(source, { allowSeedFallback: true });
  const productMap = new Map(
    snapshot.products
      .filter((product) => product.published)
      .map((product) => [product.id, product] as const),
  );

  const normalizedItems: CartItem[] = payload.items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error(`Product ${item.productId} is no longer available`);
    }

    if (!product.sizes.includes(item.size)) {
      throw new Error(`${product.name} is not available in ${item.size}`);
    }

    return {
      productId: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
      image: getPrimaryImage(product) || item.image,
      size: item.size,
      quantity: item.quantity,
    };
  });

  const totals = calculateOrderTotal(normalizedItems);
  const orderId = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  const order: OrderSummary = {
    id: orderId,
    status: "pending",
    paymentStatus: "unpaid",
    subtotal: totals.subtotal,
    shippingFee: totals.shippingFee,
    total: totals.total,
    items: normalizedItems,
    customer: payload.customer,
    createdAt,
    emailSentAt: null,
  };

  await upsertOrder(source, order);

  const origin = new URL(request.url).origin;
  const lineItems = normalizedItems.map((item) => ({
    quantity: item.quantity,
    price_data: {
      currency: "ngn",
      unit_amount: item.price,
      product_data: {
        name: `${item.name} - ${item.size}`,
        description: item.category,
      },
    },
  }));

  if (totals.shippingFee > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: "ngn",
        unit_amount: totals.shippingFee,
        product_data: {
          name: "Standard Delivery",
          description: "Delivery within Nigeria",
        },
      },
    });
  }

  const session = await stripeRequest<StripeCheckoutSession>(source, "/v1/checkout/sessions", {
    method: "POST",
    body: {
      mode: "payment",
      success_url: `${origin}/checkout-success?order_id=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout?cancelled=1`,
      client_reference_id: orderId,
      customer_creation: "always",
      customer_email: payload.customer.email,
      billing_address_collection: "required",
      phone_number_collection: { enabled: true },
      shipping_address_collection: { allowed_countries: ["NG"] },
      payment_method_types: ["card"],
      metadata: {
        order_id: orderId,
        customer_name: `${payload.customer.firstName} ${payload.customer.lastName}`,
      },
      custom_text: {
        shipping_address: {
          message: "Made-to-order pieces ship within 7-14 days after payment confirmation.",
        },
        submit: {
          message: "You will receive an order confirmation email after payment clears.",
        },
      },
      line_items: lineItems,
    },
  });

  await upsertOrder(source, {
    ...order,
    stripeSessionId: session.id,
  });

  return {
    orderId,
    sessionId: session.id,
    url: session.url,
  } satisfies CheckoutSessionResponse;
}

async function listStripeLineItems(source: unknown, sessionId: string) {
  const payload = await stripeRequest<{ data: StripeLineItem[] }>(
    source,
    `/v1/checkout/sessions/${sessionId}/line_items`,
  );
  return payload.data;
}

async function getStripeSession(source: unknown, sessionId: string) {
  return stripeRequest<StripeCheckoutSession>(source, `/v1/checkout/sessions/${sessionId}`);
}

function composeAddress(address?: {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  country?: string;
}) {
  return [address?.line1, address?.line2].filter(Boolean).join(", ");
}

function splitName(name?: string) {
  if (!name) return { firstName: "", lastName: "" };
  const [firstName, ...rest] = name.trim().split(" ");
  return {
    firstName: firstName ?? "",
    lastName: rest.join(" "),
  };
}

async function hydrateOrderFromStripe(source: unknown, orderId: string, sessionId: string) {
  const session = await getStripeSession(source, sessionId);
  const lineItems = await listStripeLineItems(source, sessionId);

  const hydratedItems: CartItem[] = lineItems
    .filter((lineItem) => lineItem.description !== "Standard Delivery")
    .map((lineItem, index) => {
      const [name, size] = (lineItem.description ?? "Order Item").split(" - ");
      const quantity = Number(lineItem.quantity ?? 1);
      const total = Number(lineItem.amount_total ?? 0);

      return {
        productId: `${orderId}-${index + 1}`,
        name,
        price: quantity > 0 ? Math.round(total / quantity) : total,
        category: "Women",
        image: "",
        size: size ?? "Standard",
        quantity,
      };
    });

  const details = splitName(session.shipping_details?.name ?? session.customer_details?.name);

  return {
    id: orderId,
    status:
      session.status === "expired"
        ? "cancelled"
        : session.payment_status === "paid"
          ? "paid"
          : "processing",
    paymentStatus: session.payment_status ?? "unknown",
    subtotal: Number(session.amount_subtotal ?? 0),
    shippingFee: Number(session.amount_total ?? 0) - Number(session.amount_subtotal ?? 0),
    total: Number(session.amount_total ?? 0),
    items: hydratedItems,
    customer: {
      firstName: details.firstName,
      lastName: details.lastName,
      email: session.customer_details?.email ?? "",
      phone: session.shipping_details?.phone ?? session.customer_details?.phone ?? "",
      address:
        composeAddress(session.shipping_details?.address ?? session.customer_details?.address) ??
        "",
      city:
        session.shipping_details?.address?.city ?? session.customer_details?.address?.city ?? "",
      state:
        session.shipping_details?.address?.state ?? session.customer_details?.address?.state ?? "",
      country:
        session.shipping_details?.address?.country ??
        session.customer_details?.address?.country ??
        "Nigeria",
      notes: "",
    } satisfies CheckoutCustomer,
    createdAt: new Date().toISOString(),
    stripeSessionId: session.id,
    emailSentAt: null,
  } satisfies OrderSummary;
}

function buildEmailMarkup(order: OrderSummary) {
  const items = order.items
    .map(
      (item) =>
        `<tr><td style="padding:8px 0;">${item.name} (${item.size}) x ${item.quantity}</td><td style="padding:8px 0; text-align:right;">${formatPrice(item.price * item.quantity)}</td></tr>`,
    )
    .join("");

  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:620px;margin:0 auto;padding:32px;color:#1f1a2b;">
      <p style="letter-spacing:0.28em;font-size:12px;text-transform:uppercase;color:#6b1fa6;">Maravi Order Confirmation</p>
      <h1 style="font-family:Georgia,serif;font-size:36px;margin:12px 0 8px;">Thank you for your order.</h1>
      <p style="line-height:1.7;">We have received payment for order <strong>${order.id}</strong>. Your pieces will move into cutting, stitching, and finishing in our Abuja studio.</p>
      <table style="width:100%;border-collapse:collapse;margin-top:24px;">
        <tbody>${items}</tbody>
      </table>
      <div style="margin-top:24px;padding-top:16px;border-top:1px solid #e7d9ef;">
        <p style="margin:0 0 8px;">Subtotal: ${formatPrice(order.subtotal)}</p>
        <p style="margin:0 0 8px;">Delivery: ${formatPrice(order.shippingFee)}</p>
        <p style="margin:0;font-weight:600;">Total: ${formatPrice(order.total)}</p>
      </div>
      <p style="margin-top:24px;line-height:1.7;">Delivery address: ${order.customer.address}, ${order.customer.city}, ${order.customer.state}, ${order.customer.country}</p>
    </div>
  `;
}

async function sendOrderConfirmationEmail(source: unknown, order: OrderSummary) {
  const env = getServerEnv(source);
  if (!env.RESEND_API_KEY || !env.ORDER_EMAIL_FROM) {
    return null;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: env.ORDER_EMAIL_FROM,
      to: [order.customer.email],
      reply_to: env.ORDER_EMAIL_REPLY_TO,
      subject: `Maravi order confirmation - ${order.id}`,
      html: buildEmailMarkup(order),
      text: `Thank you for your order ${order.id}. Total paid: ${order.total}. Delivery to ${order.customer.address}, ${order.customer.city}, ${order.customer.state}, ${order.customer.country}.`,
    }),
  });

  if (!response.ok) {
    const payload = (await response.text()) || "Unable to send confirmation email";
    throw new Error(payload);
  }

  return response.json();
}

async function hmacHex(secret: string, payload: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return [...new Uint8Array(signature)]
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;

  let mismatch = 0;
  for (let index = 0; index < a.length; index += 1) {
    mismatch |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }

  return mismatch === 0;
}

async function verifyStripeSignature(
  requestBody: string,
  signatureHeader: string | null,
  secret: string | undefined,
) {
  if (!signatureHeader || !secret) return false;

  const parsed = signatureHeader.split(",").reduce<Record<string, string[]>>((acc, part) => {
    const [key, value] = part.split("=");
    if (!key || !value) return acc;
    acc[key] = [...(acc[key] ?? []), value];
    return acc;
  }, {});

  const timestamp = parsed.t?.[0];
  const signatures = parsed.v1 ?? [];

  if (!timestamp || signatures.length === 0) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;

  const expected = await hmacHex(secret, `${timestamp}.${requestBody}`);
  return signatures.some((signature) => timingSafeEqual(signature, expected));
}

async function handleStripeWebhook(request: Request, source: unknown) {
  const env = getServerEnv(source);
  const rawBody = await request.text();
  const valid = await verifyStripeSignature(
    rawBody,
    request.headers.get("stripe-signature"),
    env.STRIPE_WEBHOOK_SECRET,
  );

  if (!valid) {
    return errorResponse("Invalid Stripe webhook signature", 400);
  }

  const event = JSON.parse(rawBody) as {
    type?: string;
    data?: { object?: StripeCheckoutSession };
  };

  const session = event.data?.object;
  const orderId = session?.metadata?.order_id ?? session?.client_reference_id;
  if (!session?.id || !orderId) {
    return json({ received: true });
  }

  const eventType = event.type ?? "";
  if (
    eventType !== "checkout.session.completed" &&
    eventType !== "checkout.session.async_payment_succeeded" &&
    eventType !== "checkout.session.expired"
  ) {
    return json({ received: true });
  }

  let order =
    (await getOrderById(source, orderId)) ??
    (await hydrateOrderFromStripe(source, orderId, session.id));

  order = {
    ...order,
    status:
      eventType === "checkout.session.expired"
        ? "cancelled"
        : session.payment_status === "paid"
          ? "paid"
          : "processing",
    paymentStatus: session.payment_status ?? "unknown",
    stripeSessionId: session.id,
  };

  if (order.status === "paid" && !order.emailSentAt) {
    await sendOrderConfirmationEmail(source, order);
    order.emailSentAt = new Date().toISOString();
  }

  await upsertOrder(source, order);

  return json({ received: true });
}

function sanitizeProductInput(product: Product) {
  const timestamp = new Date().toISOString();
  return {
    ...product,
    id: slugify(product.id || product.name),
    slug: slugify(product.slug || product.name),
    createdAt: product.createdAt || timestamp,
    updatedAt: timestamp,
  } satisfies Product;
}

function sanitizeCollectionInput(collection: Collection) {
  const timestamp = new Date().toISOString();
  return {
    ...collection,
    id: slugify(collection.id || collection.name),
    slug: slugify(collection.slug || collection.name),
    createdAt: collection.createdAt || timestamp,
    updatedAt: timestamp,
  } satisfies Collection;
}

async function handleAdminSession(request: Request, source: unknown) {
  const [{ user }, catalog] = await Promise.all([
    requireAdminUser(source, request.headers.get("authorization")),
    readCatalogSnapshot(source, { allowSeedFallback: true }).catch(() => ({
      snapshot: clone(defaultCatalog),
      persistence: "seed" as PersistenceMode,
    })),
  ]);

  return json({
    authenticated: Boolean(user),
    hasConfiguredAuth: getHasConfiguredSupabase(source),
    persistence: catalog.persistence,
    adminEmail: getSupabaseAdminEmail(source) || null,
  } satisfies AdminSessionResponse);
}

async function requireAdmin(request: Request, source: unknown) {
  const { user } = await requireAdminUser(source, request.headers.get("authorization"));
  if (!user) {
    return errorResponse("Authentication required", 401);
  }

  return null;
}

async function handleAdminCatalogGet(request: Request, source: unknown) {
  const authError = await requireAdmin(request, source);
  if (authError) return authError;

  return json(await readCatalogResponse(source, true, { allowSeedFallback: true }));
}

async function handleSiteSettingsGet(source: unknown) {
  return json(await readSiteSettings(source, { allowSeedFallback: true }));
}

async function handleAdminSiteSettingsGet(request: Request, source: unknown) {
  const authError = await requireAdmin(request, source);
  if (authError) return authError;

  return json(await readSiteSettings(source, { allowSeedFallback: true }));
}

async function handleAdminSiteSettingsPut(request: Request, source: unknown) {
  const authError = await requireAdmin(request, source);
  if (authError) return authError;

  const settings = siteSettingsSchema.parse(await request.json());
  return json(await saveSiteSettings(source, settings));
}

async function handleNewsletterSubscribe(request: Request, source: unknown) {
  const payload = newsletterSubscribeSchema.parse(await request.json());
  const subscriber = await subscribeNewsletter(source, payload.email);
  return json({ ok: true, subscriber });
}

async function handleAdminNewsletterGet(request: Request, source: unknown) {
  const authError = await requireAdmin(request, source);
  if (authError) return authError;

  return json({ subscribers: await listNewsletterSubscribers(source) });
}

async function handleAdminNewsletterDelete(
  request: Request,
  source: unknown,
  subscriberId: string,
) {
  const authError = await requireAdmin(request, source);
  if (authError) return authError;

  await deleteNewsletterSubscriber(source, subscriberId);
  return json({ ok: true });
}

function dataUrlToBuffer(dataUrl: string) {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid image payload");
  }

  const [, mimeType, base64] = match;
  return {
    mimeType,
    buffer: Buffer.from(base64, "base64"),
  };
}

function extensionFromMimeType(mimeType: string) {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    default:
      return "bin";
  }
}

async function ensureStorageBucket(source: unknown) {
  const supabase = getSupabaseServiceClient(source);
  const { data, error } = await supabase.storage.listBuckets();
  assertNoSupabaseError(error);

  if ((data ?? []).some((bucket) => bucket.name === PRODUCT_IMAGES_BUCKET)) {
    return;
  }

  const created = await supabase.storage.createBucket(PRODUCT_IMAGES_BUCKET, {
    public: true,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    fileSizeLimit: 10 * 1024 * 1024,
  });
  assertNoSupabaseError(created.error);
}

async function uploadProductImages(source: unknown, files: UploadedImageInput[]) {
  await ensureStorageBucket(source);

  const supabase = getSupabaseServiceClient(source);

  return Promise.all(
    files.map(async (file, index) => {
      const { mimeType, buffer } = dataUrlToBuffer(file.dataUrl);
      const extension = extensionFromMimeType(mimeType);
      const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "product-image";
      const objectPath = `products/${baseName}-${Date.now()}-${index + 1}-${crypto.randomUUID().slice(0, 8)}.${extension}`;

      const upload = await supabase.storage.from(PRODUCT_IMAGES_BUCKET).upload(objectPath, buffer, {
        contentType: mimeType,
        upsert: false,
      });
      assertNoSupabaseError(upload.error);

      const publicUrl = supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(objectPath)
        .data.publicUrl;

      return {
        type: "image",
        id: objectPath.replace(/[^a-z0-9]+/gi, "-").toLowerCase(),
        alt: file.alt,
        url: publicUrl,
      } satisfies ProductImage;
    }),
  );
}

async function handleAdminUploads(request: Request, source: unknown) {
  const authError = await requireAdmin(request, source);
  if (authError) return authError;

  const payload = adminImageUploadSchema.parse(await request.json());
  const images = await uploadProductImages(source, payload.files);
  return json({ images });
}

async function handleAdminCatalogPut(request: Request, source: unknown) {
  const authError = await requireAdmin(request, source);
  if (authError) return authError;

  const parsed = catalogSnapshotSchema.parse(await request.json());
  const collections = parsed.collections.map((collection) => sanitizeCollectionInput(collection));
  const collectionIds = new Set(collections.map((collection) => collection.id));
  const products = parsed.products.map((product) => sanitizeProductInput(product));

  for (const product of products) {
    if (!collectionIds.has(product.collectionId)) {
      return errorResponse(`Collection ${product.collectionId} does not exist`, 400);
    }
  }

  await replaceCatalog(source, { collections, products });

  return json(await readCatalogResponse(source, true));
}

async function handleCheckout(request: Request, source: unknown) {
  try {
    const payload = checkoutPayloadSchema.parse(await request.json()) as CheckoutPayload;
    const session = await createStripeCheckoutSession(source, request, payload);
    return json(session);
  } catch (error) {
    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }
    return errorResponse("Unable to create checkout session", 500);
  }
}

async function handleOrderLookup(request: Request, source: unknown, orderId: string) {
  const sessionId = new URL(request.url).searchParams.get("session_id");

  let order = await getOrderById(source, orderId);

  if (!order && sessionId && getServerEnv(source).STRIPE_SECRET_KEY) {
    order = await hydrateOrderFromStripe(source, orderId, sessionId);
    await upsertOrder(source, order);
  }

  if (!order && sessionId) {
    order = await getOrderBySessionId(source, sessionId);
  }

  if (!order) {
    return errorResponse("Order not found", 404);
  }

  return json(order);
}

export async function handleCommerceApiRequest(request: Request, source: unknown) {
  const url = new URL(request.url);
  const { pathname } = url;

  try {
    if (pathname === "/api/catalog" && request.method === "GET") {
      return json(await readCatalogResponse(source, false, { allowSeedFallback: true }));
    }

    if (pathname === "/api/site-settings" && request.method === "GET") {
      return handleSiteSettingsGet(source);
    }

    if (pathname === "/api/newsletter/subscribe" && request.method === "POST") {
      return handleNewsletterSubscribe(request, source);
    }

    if (pathname === "/api/admin/session" && request.method === "GET") {
      return handleAdminSession(request, source);
    }

    if (pathname === "/api/admin/site-settings" && request.method === "GET") {
      return handleAdminSiteSettingsGet(request, source);
    }

    if (pathname === "/api/admin/site-settings" && request.method === "PUT") {
      return handleAdminSiteSettingsPut(request, source);
    }

    if (pathname === "/api/admin/newsletter" && request.method === "GET") {
      return handleAdminNewsletterGet(request, source);
    }

    if (pathname.startsWith("/api/admin/newsletter/") && request.method === "DELETE") {
      const subscriberId = pathname.replace("/api/admin/newsletter/", "");
      return handleAdminNewsletterDelete(request, source, subscriberId);
    }

    if (pathname === "/api/admin/catalog" && request.method === "GET") {
      return handleAdminCatalogGet(request, source);
    }

    if (pathname === "/api/admin/catalog" && request.method === "PUT") {
      return handleAdminCatalogPut(request, source);
    }

    if (pathname === "/api/admin/uploads" && request.method === "POST") {
      return handleAdminUploads(request, source);
    }

    if (pathname === "/api/checkout/session" && request.method === "POST") {
      return handleCheckout(request, source);
    }

    if (pathname === "/api/stripe/webhook" && request.method === "POST") {
      return handleStripeWebhook(request, source);
    }

    if (pathname.startsWith("/api/orders/") && request.method === "GET") {
      const orderId = pathname.replace("/api/orders/", "");
      return handleOrderLookup(request, source, orderId);
    }

    return null;
  } catch (error) {
    console.error(error);
    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }
    return errorResponse("Unexpected API error", 500);
  }
}
