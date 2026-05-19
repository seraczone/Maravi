import type {
  AdminSessionResponse,
  CatalogResponse,
  CatalogSnapshot,
  CheckoutPayload,
  CheckoutSessionResponse,
  NewsletterSubscriber,
  OrderSummary,
  ProductImage,
  SiteSettings,
} from "@/lib/products";
import { getSupabaseClient } from "@/lib/supabase";

async function request<T>(path: string, init?: RequestInit, options?: { auth?: boolean }) {
  const headers = new Headers(init?.headers);
  const body = init?.body;

  if (!headers.has("content-type") && body) {
    headers.set("content-type", "application/json");
  }

  if (options?.auth) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.access_token) {
        headers.set("authorization", `Bearer ${session.access_token}`);
      }
    }
  }

  const response = await fetch(path, {
    ...init,
    body,
    headers,
  });

  const payload = (await response.json()) as T & { message?: string };
  if (!response.ok) {
    throw new Error(payload.message ?? "Request failed");
  }

  return payload;
}

export function getPublicCatalog() {
  return request<CatalogResponse>("/api/catalog", { method: "GET" });
}

export function getSiteSettings() {
  return request<SiteSettings>("/api/site-settings", { method: "GET" });
}

export function getAdminSession() {
  return request<AdminSessionResponse>("/api/admin/session", { method: "GET" }, { auth: true });
}

export async function loginAdmin(email: string, password: string) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase auth is only available in the browser");
  }

  const { error, data } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  if (!data.session) {
    throw new Error("Supabase did not return an authenticated session");
  }

  return { ok: true as const };
}

export async function logoutAdmin() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase auth is only available in the browser");
  }

  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }

  return { ok: true as const };
}

export function getAdminCatalog() {
  return request<CatalogResponse>("/api/admin/catalog", { method: "GET" }, { auth: true });
}

export function getAdminSiteSettings() {
  return request<SiteSettings>("/api/admin/site-settings", { method: "GET" }, { auth: true });
}

export function saveAdminSiteSettings(settings: SiteSettings) {
  return request<SiteSettings>(
    "/api/admin/site-settings",
    {
      method: "PUT",
      body: JSON.stringify(settings),
    },
    { auth: true },
  );
}

export function getAdminNewsletterSubscribers() {
  return request<{ subscribers: NewsletterSubscriber[] }>(
    "/api/admin/newsletter",
    { method: "GET" },
    { auth: true },
  );
}

export function deleteAdminNewsletterSubscriber(subscriberId: string) {
  return request<{ ok: true }>(
    `/api/admin/newsletter/${subscriberId}`,
    { method: "DELETE" },
    { auth: true },
  );
}

export function saveAdminCatalog(snapshot: CatalogSnapshot) {
  return request<CatalogResponse>(
    "/api/admin/catalog",
    {
      method: "PUT",
      body: JSON.stringify(snapshot),
    },
    { auth: true },
  );
}

export function uploadAdminImages(files: Array<{ name: string; alt: string; dataUrl: string }>) {
  return request<{ images: ProductImage[] }>(
    "/api/admin/uploads",
    {
      method: "POST",
      body: JSON.stringify({ files }),
    },
    { auth: true },
  );
}

export function subscribeToNewsletter(email: string) {
  return request<{ ok: true; subscriber: NewsletterSubscriber }>("/api/newsletter/subscribe", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function createCheckoutSession(payload: CheckoutPayload) {
  return request<CheckoutSessionResponse>("/api/checkout/session", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getOrder(orderId: string, sessionId?: string | null) {
  const search = sessionId ? `?${new URLSearchParams({ session_id: sessionId }).toString()}` : "";

  return request<OrderSummary>(`/api/orders/${orderId}${search}`, {
    method: "GET",
  });
}
