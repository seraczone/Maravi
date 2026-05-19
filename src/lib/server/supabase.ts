import { createClient } from "@supabase/supabase-js";
import { getServerEnv } from "@/lib/server/env";

export const PRODUCT_IMAGES_BUCKET = "product-images";

export function getSupabaseServiceClient(source?: unknown) {
  const env = getServerEnv(source);
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function requireAdminUser(source: unknown, authorizationHeader: string | null) {
  const env = getServerEnv(source);
  if (!env.SUPABASE_ADMIN_EMAIL) {
    return { user: null, env };
  }

  const token = readBearerToken(authorizationHeader);
  if (!token) {
    return { user: null, env };
  }

  const supabase = getSupabaseServiceClient(source);
  const { data, error } = await supabase.auth.getUser(token);
  if (error) {
    return { user: null, env };
  }

  const user = data.user;
  const isAllowedAdmin = user?.email?.toLowerCase() === env.SUPABASE_ADMIN_EMAIL.toLowerCase();
  return {
    user: isAllowedAdmin ? user : null,
    env,
  };
}

export function getSupabaseAdminEmail(source?: unknown) {
  return getServerEnv(source).SUPABASE_ADMIN_EMAIL ?? "";
}

export function getPublicStorageUrl(source: unknown, path: string) {
  const env = getServerEnv(source);
  if (!env.SUPABASE_URL) {
    throw new Error("Missing SUPABASE_URL");
  }

  const cleanPath = path.replace(/^\/+/, "");
  return `${env.SUPABASE_URL}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/${cleanPath}`;
}

function readBearerToken(header: string | null) {
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return null;
  }

  return token;
}
