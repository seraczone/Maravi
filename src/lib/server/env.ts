import { config as loadDotEnv } from "dotenv";

loadDotEnv({ path: ".env.local" });

export type ServerEnv = {
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  SUPABASE_ADMIN_EMAIL?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  RESEND_API_KEY?: string;
  ORDER_EMAIL_FROM?: string;
  ORDER_EMAIL_REPLY_TO?: string;
};

export function getServerEnv(source?: unknown): ServerEnv {
  const runtime = source && typeof source === "object" ? (source as Record<string, unknown>) : {};
  return {
    SUPABASE_URL: readString(runtime.SUPABASE_URL, process.env.SUPABASE_URL),
    SUPABASE_ANON_KEY: readString(runtime.SUPABASE_ANON_KEY, process.env.SUPABASE_ANON_KEY),
    SUPABASE_SERVICE_ROLE_KEY: readString(
      runtime.SUPABASE_SERVICE_ROLE_KEY,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    ),
    SUPABASE_ADMIN_EMAIL: readString(
      runtime.SUPABASE_ADMIN_EMAIL,
      process.env.SUPABASE_ADMIN_EMAIL,
    ),
    STRIPE_SECRET_KEY: readString(runtime.STRIPE_SECRET_KEY, process.env.STRIPE_SECRET_KEY),
    STRIPE_WEBHOOK_SECRET: readString(
      runtime.STRIPE_WEBHOOK_SECRET,
      process.env.STRIPE_WEBHOOK_SECRET,
    ),
    RESEND_API_KEY: readString(runtime.RESEND_API_KEY, process.env.RESEND_API_KEY),
    ORDER_EMAIL_FROM: readString(runtime.ORDER_EMAIL_FROM, process.env.ORDER_EMAIL_FROM),
    ORDER_EMAIL_REPLY_TO: readString(
      runtime.ORDER_EMAIL_REPLY_TO,
      process.env.ORDER_EMAIL_REPLY_TO,
    ),
  };
}

function readString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === "string" && value.length > 0) {
      return value;
    }
  }

  return undefined;
}
