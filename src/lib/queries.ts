import { useQuery } from "@tanstack/react-query";
import {
  ADMIN_CATALOG_QUERY_KEY,
  ADMIN_NEWSLETTER_QUERY_KEY,
  ADMIN_SITE_SETTINGS_QUERY_KEY,
  ADMIN_SESSION_QUERY_KEY,
  CATALOG_QUERY_KEY,
  SITE_SETTINGS_QUERY_KEY,
} from "@/lib/products";
import {
  getAdminCatalog,
  getAdminNewsletterSubscribers,
  getAdminSession,
  getAdminSiteSettings,
  getPublicCatalog,
  getSiteSettings,
} from "@/lib/api";

export function useCatalogQuery() {
  return useQuery({
    queryKey: CATALOG_QUERY_KEY,
    queryFn: getPublicCatalog,
    staleTime: 60_000,
  });
}

export function useSiteSettingsQuery() {
  return useQuery({
    queryKey: SITE_SETTINGS_QUERY_KEY,
    queryFn: getSiteSettings,
    staleTime: 60_000,
  });
}

export function useAdminSessionQuery() {
  return useQuery({
    queryKey: ADMIN_SESSION_QUERY_KEY,
    queryFn: getAdminSession,
    staleTime: 15_000,
  });
}

export function useAdminCatalogQuery(enabled: boolean) {
  return useQuery({
    queryKey: ADMIN_CATALOG_QUERY_KEY,
    queryFn: getAdminCatalog,
    enabled,
    staleTime: 5_000,
  });
}

export function useAdminSiteSettingsQuery(enabled: boolean) {
  return useQuery({
    queryKey: ADMIN_SITE_SETTINGS_QUERY_KEY,
    queryFn: getAdminSiteSettings,
    enabled,
    staleTime: 5_000,
  });
}

export function useAdminNewsletterQuery(enabled: boolean) {
  return useQuery({
    queryKey: ADMIN_NEWSLETTER_QUERY_KEY,
    queryFn: getAdminNewsletterSubscribers,
    enabled,
    staleTime: 5_000,
  });
}
