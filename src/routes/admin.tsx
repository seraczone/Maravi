import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, ImagePlus, LogOut, Mail, Phone, Plus, Save, Trash2 } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  deleteAdminNewsletterSubscriber,
  loginAdmin,
  logoutAdmin,
  saveAdminCatalog,
  saveAdminSiteSettings,
  uploadAdminImages,
} from "@/lib/api";
import {
  ADMIN_CATALOG_QUERY_KEY,
  ADMIN_NEWSLETTER_QUERY_KEY,
  ADMIN_SITE_SETTINGS_QUERY_KEY,
  ADMIN_SESSION_QUERY_KEY,
  PRODUCT_CATEGORIES,
  SITE_SETTINGS_QUERY_KEY,
  defaultSiteSettings,
  getMediaPreviewUrl,
  isVideoMedia,
  slugify,
  type CatalogSnapshot,
  type Collection,
  type NewsletterSubscriber,
  type Product,
  type SiteSettings,
} from "@/lib/products";
import {
  useAdminCatalogQuery,
  useAdminNewsletterQuery,
  useAdminSessionQuery,
  useAdminSiteSettingsQuery,
} from "@/lib/queries";
import { SUPABASE_ADMIN_EMAIL } from "@/lib/supabase";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

function emptyCollection(): Collection {
  const timestamp = new Date().toISOString();
  return {
    id: `collection-${crypto.randomUUID().slice(0, 8)}`,
    name: "New Collection",
    slug: `collection-${crypto.randomUUID().slice(0, 8)}`,
    description: "Collection description",
    heroImage: "",
    published: true,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function emptyProduct(collectionId: string): Product {
  const timestamp = new Date().toISOString();
  return {
    id: `product-${crypto.randomUUID().slice(0, 8)}`,
    slug: `product-${crypto.randomUUID().slice(0, 8)}`,
    name: "New Product",
    price: 50000,
    category: "Women",
    collectionId,
    description: "Describe the silhouette, fabrication, and fit.",
    details: ["Made to order"],
    sizeGuide: "Add a short size and fit note.",
    sizes: ["S", "M", "L"],
    gallery: [],
    featured: false,
    published: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function duplicateProduct(source: Product): Product {
  const timestamp = new Date().toISOString();
  const name = `${source.name} Copy`;

  return {
    ...source,
    id: `product-${crypto.randomUUID().slice(0, 8)}`,
    slug: slugify(name),
    name,
    featured: false,
    published: false,
    gallery: [...source.gallery],
    details: [...source.details],
    sizes: [...source.sizes],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

async function fileToDataUrl(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Unable to prepare image upload");
  }

  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

async function filesToUploadPayload(files: FileList | null, baseName: string) {
  if (!files || files.length === 0) return [];

  return Promise.all(
    Array.from(files).map(async (file, index) => ({
      name: file.name || `${slugify(baseName)}-${index + 1}.jpg`,
      alt: `${baseName} ${index + 1}`,
      dataUrl: await fileToDataUrl(file),
    })),
  );
}

function AdminPage() {
  const queryClient = useQueryClient();
  const sessionQuery = useAdminSessionQuery();
  const catalogQuery = useAdminCatalogQuery(Boolean(sessionQuery.data?.authenticated));
  const siteSettingsQuery = useAdminSiteSettingsQuery(Boolean(sessionQuery.data?.authenticated));
  const newsletterQuery = useAdminNewsletterQuery(Boolean(sessionQuery.data?.authenticated));

  const [email, setEmail] = useState(SUPABASE_ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [editableCatalog, setEditableCatalog] = useState<CatalogSnapshot | null>(null);
  const [editableSiteSettings, setEditableSiteSettings] = useState<SiteSettings | null>(
    defaultSiteSettings,
  );
  const [hasLocalEdits, setHasLocalEdits] = useState(false);
  const [hasSiteSettingsEdits, setHasSiteSettingsEdits] = useState(false);
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | Product["category"]>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

  useEffect(() => {
    if (catalogQuery.data && !hasLocalEdits) {
      setEditableCatalog({
        collections: catalogQuery.data.collections,
        products: catalogQuery.data.products,
      });
    }
  }, [catalogQuery.data, hasLocalEdits]);

  useEffect(() => {
    if (!email && sessionQuery.data?.adminEmail) {
      setEmail(sessionQuery.data.adminEmail);
    }
  }, [email, sessionQuery.data?.adminEmail]);

  useEffect(() => {
    if (siteSettingsQuery.data && !hasSiteSettingsEdits) {
      setEditableSiteSettings(siteSettingsQuery.data);
    }
  }, [hasSiteSettingsEdits, siteSettingsQuery.data]);

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      loginAdmin(email, password),
    onSuccess: async () => {
      setPassword("");
      await queryClient.invalidateQueries({ queryKey: ADMIN_SESSION_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: ADMIN_CATALOG_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: ADMIN_SITE_SETTINGS_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: ADMIN_NEWSLETTER_QUERY_KEY });
      toast.success("Admin session started");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Login failed");
    },
  });

  const logoutMutation = useMutation({
    mutationFn: logoutAdmin,
    onSuccess: async () => {
      setEditableCatalog(null);
      setEditableSiteSettings(defaultSiteSettings);
      setHasLocalEdits(false);
      setHasSiteSettingsEdits(false);
      await queryClient.invalidateQueries({ queryKey: ADMIN_SESSION_QUERY_KEY });
      toast.success("Signed out");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Logout failed");
    },
  });

  const saveMutation = useMutation({
    mutationFn: saveAdminCatalog,
    onSuccess: async (nextCatalog) => {
      setEditableCatalog({
        collections: nextCatalog.collections,
        products: nextCatalog.products,
      });
      setHasLocalEdits(false);
      await queryClient.invalidateQueries({ queryKey: ADMIN_CATALOG_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: ["catalog"] });
      toast.success("Catalog saved");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to save catalog");
    },
  });

  const saveSiteSettingsMutation = useMutation({
    mutationFn: saveAdminSiteSettings,
    onSuccess: async (nextSettings) => {
      setEditableSiteSettings(nextSettings);
      setHasSiteSettingsEdits(false);
      await queryClient.invalidateQueries({ queryKey: ADMIN_SITE_SETTINGS_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: SITE_SETTINGS_QUERY_KEY });
      toast.success("Footer settings saved");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to save footer settings");
    },
  });

  const deleteSubscriberMutation = useMutation({
    mutationFn: deleteAdminNewsletterSubscriber,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ADMIN_NEWSLETTER_QUERY_KEY });
      toast.success("Subscriber removed");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to remove subscriber");
    },
  });

  if (sessionQuery.isPending) {
    return (
      <section className="px-6 py-40 text-center md:px-10">
        <p className="font-serif text-4xl">Loading admin panel...</p>
      </section>
    );
  }

  if (!sessionQuery.data?.authenticated) {
    return (
      <section className="px-6 pb-20 pt-32 md:px-10 md:pb-28 md:pt-36">
        <div className="mx-auto max-w-xl rounded-[2rem] border border-border bg-[color:var(--color-cream)] p-8">
          <p className="eyebrow text-primary">Admin</p>
          <h1 className="mt-4 font-serif text-5xl">Catalog control.</h1>
          <p className="mt-4 text-muted-foreground">
            Upload product imagery, manage collections, and publish or hide pieces from the shop.
          </p>

          {!sessionQuery.data?.hasConfiguredAuth ? (
            <div className="mt-6 rounded-3xl border border-amber-300/70 bg-amber-100/50 px-4 py-3 text-sm text-amber-950">
              Set the `SUPABASE_*` env vars, run `supabase/schema.sql`, and create a Supabase Auth
              email/password user for the configured admin email before using this panel.
            </div>
          ) : null}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              loginMutation.mutate({ email, password });
            }}
            className="mt-8 space-y-4"
          >
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-sm text-muted-foreground">
                Admin email
              </label>
              <Input
                id="admin-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-11 rounded-2xl"
                required
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-2 block text-sm text-muted-foreground">
                Supabase password
              </label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-11 rounded-2xl"
                required
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="h-12 rounded-full px-8"
              disabled={loginMutation.isPending || !sessionQuery.data?.hasConfiguredAuth}
            >
              {loginMutation.isPending ? "Signing in..." : "Enter admin"}
            </Button>
          </form>
        </div>
      </section>
    );
  }

  if (
    catalogQuery.isPending ||
    siteSettingsQuery.isPending ||
    !editableCatalog ||
    !editableSiteSettings
  ) {
    return (
      <section className="px-6 py-40 text-center md:px-10">
        <p className="font-serif text-4xl">Loading catalog...</p>
      </section>
    );
  }

  const usedCollectionIds = new Set(
    editableCatalog.products.map((product) => product.collectionId),
  );
  const publishedProductCount = editableCatalog.products.filter(
    (product) => product.published,
  ).length;
  const draftProductCount = editableCatalog.products.length - publishedProductCount;
  const featuredProductCount = editableCatalog.products.filter(
    (product) => product.featured,
  ).length;
  const subscriberCount = newsletterQuery.data?.subscribers.length ?? 0;
  const filteredProducts = editableCatalog.products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      product.slug.toLowerCase().includes(productSearch.toLowerCase());
    const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "published" ? product.published : !product.published);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  function updateCollection(collectionId: string, updater: (collection: Collection) => Collection) {
    setEditableCatalog((current) =>
      current
        ? {
            ...current,
            collections: current.collections.map((collection) =>
              collection.id === collectionId
                ? { ...updater(collection), updatedAt: new Date().toISOString() }
                : collection,
            ),
          }
        : current,
    );
    setHasLocalEdits(true);
  }

  function updateProduct(productId: string, updater: (product: Product) => Product) {
    setEditableCatalog((current) =>
      current
        ? {
            ...current,
            products: current.products.map((product) =>
              product.id === productId
                ? { ...updater(product), updatedAt: new Date().toISOString() }
                : product,
            ),
          }
        : current,
    );
    setHasLocalEdits(true);
  }

  function updateSiteSettings(updater: (settings: SiteSettings) => SiteSettings) {
    setEditableSiteSettings((current) =>
      current
        ? {
            ...updater(current),
            id: defaultSiteSettings.id,
            updatedAt: new Date().toISOString(),
          }
        : current,
    );
    setHasSiteSettingsEdits(true);
  }

  return (
    <section className="px-6 pb-20 pt-32 md:px-10 md:pb-28 md:pt-36">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-8 flex flex-col gap-4 rounded-[2rem] border border-border bg-[color:var(--color-cream)] p-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-primary">Admin</p>
            <h1 className="mt-4 font-serif text-5xl md:text-6xl">Merchandise control.</h1>
            <p className="mt-4 text-sm text-muted-foreground">
              Persistence: {sessionQuery.data.persistence}. Product changes are published through
              Supabase and admin access is verified with Supabase Auth.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => {
                setEditableCatalog({
                  collections: [...editableCatalog.collections, emptyCollection()],
                  products: editableCatalog.products,
                });
                setHasLocalEdits(true);
              }}
            >
              <Plus className="h-4 w-4" /> New collection
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => {
                const seededCollection = editableCatalog.collections[0] ?? emptyCollection();
                const collections =
                  editableCatalog.collections.length > 0
                    ? editableCatalog.collections
                    : [seededCollection];

                setEditableCatalog({
                  collections,
                  products: [...editableCatalog.products, emptyProduct(seededCollection.id)],
                });
                setHasLocalEdits(true);
              }}
            >
              <Plus className="h-4 w-4" /> New product
            </Button>
            <Button
              type="button"
              className="rounded-full"
              onClick={() => editableCatalog && saveMutation.mutate(editableCatalog)}
              disabled={saveMutation.isPending || !hasLocalEdits}
            >
              <Save className="h-4 w-4" />
              {saveMutation.isPending ? "Saving..." : "Save catalog"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="rounded-full"
              onClick={() => {
                if (!catalogQuery.data) return;
                setEditableCatalog({
                  collections: catalogQuery.data.collections,
                  products: catalogQuery.data.products,
                });
                setHasLocalEdits(false);
              }}
              disabled={!hasLocalEdits}
            >
              Discard changes
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="rounded-full"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
            >
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <AdminStatCard
            label="Products"
            value={String(editableCatalog.products.length)}
            note={`${filteredProducts.length} currently in view`}
          />
          <AdminStatCard
            label="Published"
            value={String(publishedProductCount)}
            note={`${draftProductCount} still in draft`}
          />
          <AdminStatCard
            label="Featured"
            value={String(featuredProductCount)}
            note="Shown first across the storefront"
          />
          <AdminStatCard
            label="Collections"
            value={String(editableCatalog.collections.length)}
            note={hasLocalEdits ? "Unsaved changes pending" : "All changes saved locally"}
          />
          <AdminStatCard
            label="Subscribers"
            value={String(subscriberCount)}
            note="Newsletter emails captured from the footer form"
          />
        </div>

        <div className="mb-10 grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <section className="rounded-[2rem] border border-border p-6">
            <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow text-primary">Footer contact</p>
                <h2 className="mt-2 font-serif text-3xl">Studio settings.</h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                  Control the footer contact details and newsletter copy shown across the site.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  className="rounded-full"
                  onClick={() =>
                    editableSiteSettings && saveSiteSettingsMutation.mutate(editableSiteSettings)
                  }
                  disabled={saveSiteSettingsMutation.isPending || !hasSiteSettingsEdits}
                >
                  <Save className="h-4 w-4" />
                  {saveSiteSettingsMutation.isPending ? "Saving..." : "Save settings"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="rounded-full"
                  disabled={!hasSiteSettingsEdits}
                  onClick={() => {
                    setEditableSiteSettings(siteSettingsQuery.data ?? defaultSiteSettings);
                    setHasSiteSettingsEdits(false);
                  }}
                >
                  Discard changes
                </Button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <LabeledField label="Contact email">
                <Input
                  value={editableSiteSettings.contactEmail}
                  onChange={(event) =>
                    updateSiteSettings((current) => ({
                      ...current,
                      contactEmail: event.target.value,
                    }))
                  }
                  className="rounded-2xl"
                />
              </LabeledField>
              <LabeledField label="Contact phone">
                <Input
                  value={editableSiteSettings.contactPhone}
                  onChange={(event) =>
                    updateSiteSettings((current) => ({
                      ...current,
                      contactPhone: event.target.value,
                    }))
                  }
                  className="rounded-2xl"
                />
              </LabeledField>
            </div>

            <div className="mt-4 grid gap-4">
              <LabeledField label="Contact address">
                <Textarea
                  value={editableSiteSettings.contactAddress}
                  onChange={(event) =>
                    updateSiteSettings((current) => ({
                      ...current,
                      contactAddress: event.target.value,
                    }))
                  }
                  className="min-h-24 rounded-2xl"
                />
              </LabeledField>
            </div>

            <div className="mt-4 grid gap-4">
              <LabeledField label="Newsletter heading">
                <Input
                  value={editableSiteSettings.newsletterHeading}
                  onChange={(event) =>
                    updateSiteSettings((current) => ({
                      ...current,
                      newsletterHeading: event.target.value,
                    }))
                  }
                  className="rounded-2xl"
                />
              </LabeledField>
              <LabeledField label="Newsletter description">
                <Textarea
                  value={editableSiteSettings.newsletterDescription}
                  onChange={(event) =>
                    updateSiteSettings((current) => ({
                      ...current,
                      newsletterDescription: event.target.value,
                    }))
                  }
                  className="min-h-28 rounded-2xl"
                />
              </LabeledField>
            </div>
          </section>

          <section className="rounded-[2rem] border border-border p-6">
            <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow text-primary">Newsletter</p>
                <h2 className="mt-2 font-serif text-3xl">Subscriber list.</h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                  Emails submitted in the footer appear here for campaigns and follow-up.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {subscriberCount} subscriber{subscriberCount === 1 ? "" : "s"}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Footer form live
                </span>
              </div>
            </div>

            {newsletterQuery.isPending ? (
              <div className="rounded-[1.5rem] bg-[color:var(--color-cream)] px-5 py-12 text-center text-sm text-muted-foreground">
                Loading subscribers...
              </div>
            ) : newsletterQuery.data?.subscribers.length ? (
              <div className="space-y-3">
                {newsletterQuery.data.subscribers.map((subscriber: NewsletterSubscriber) => (
                  <div
                    key={subscriber.id}
                    className="flex flex-col gap-3 rounded-[1.5rem] bg-[color:var(--color-cream)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{subscriber.email}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Added {new Date(subscriber.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      className="self-start rounded-full text-muted-foreground hover:text-destructive sm:self-center"
                      disabled={deleteSubscriberMutation.isPending}
                      onClick={() => deleteSubscriberMutation.mutate(subscriber.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[1.5rem] bg-[color:var(--color-cream)] px-5 py-12 text-center text-sm text-muted-foreground">
                No newsletter subscribers yet.
              </div>
            )}
          </section>
        </div>

        <div className="grid gap-10 xl:grid-cols-[380px_minmax(0,1fr)]">
          <aside className="space-y-6">
            <div className="rounded-[2rem] border border-border p-6">
              <div className="mb-4 flex items-center justify-between">
                <p className="eyebrow text-primary">Collections</p>
                <span className="text-sm text-muted-foreground">
                  {editableCatalog.collections.length}
                </span>
              </div>

              <div className="space-y-5">
                {editableCatalog.collections.map((collection) => (
                  <div
                    key={collection.id}
                    className="rounded-[1.5rem] bg-[color:var(--color-cream)] p-4"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <p className="font-medium">{collection.name}</p>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button
                            type="button"
                            className="text-muted-foreground transition-colors hover:text-destructive disabled:opacity-40"
                            disabled={usedCollectionIds.has(collection.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete collection?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This removes the collection container only. Products assigned here
                              must be moved first before deletion is allowed.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => {
                                setEditableCatalog({
                                  collections: editableCatalog.collections.filter(
                                    (entry) => entry.id !== collection.id,
                                  ),
                                  products: editableCatalog.products,
                                });
                                setHasLocalEdits(true);
                              }}
                            >
                              Delete collection
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>

                    <div className="space-y-3">
                      <Input
                        value={collection.name}
                        onChange={(event) => {
                          const nextName = event.target.value;
                          updateCollection(collection.id, (current) => ({
                            ...current,
                            name: nextName,
                            slug: slugify(nextName || current.slug),
                          }));
                        }}
                        className="rounded-2xl"
                        placeholder="Collection name"
                      />
                      <Textarea
                        value={collection.description}
                        onChange={(event) =>
                          updateCollection(collection.id, (current) => ({
                            ...current,
                            description: event.target.value,
                          }))
                        }
                        className="min-h-24 rounded-2xl"
                        placeholder="Short collection description"
                      />
                      <Input
                        value={collection.heroImage}
                        onChange={(event) =>
                          updateCollection(collection.id, (current) => ({
                            ...current,
                            heroImage: event.target.value,
                          }))
                        }
                        className="rounded-2xl"
                        placeholder="Hero image URL"
                      />
                      <label className="flex items-center gap-3 text-sm text-muted-foreground">
                        <Checkbox
                          checked={collection.published}
                          onCheckedChange={(checked) =>
                            updateCollection(collection.id, (current) => ({
                              ...current,
                              published: checked === true,
                            }))
                          }
                        />
                        Published
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-border p-6">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="eyebrow text-primary">Products</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Search, filter, and jump directly to the product you want to edit.
                  </p>
                </div>
                <span className="text-sm text-muted-foreground">
                  {filteredProducts.length}/{editableCatalog.products.length}
                </span>
              </div>

              <div className="space-y-3">
                <Input
                  value={productSearch}
                  onChange={(event) => setProductSearch(event.target.value)}
                  className="rounded-2xl"
                  placeholder="Search by name or slug"
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    value={categoryFilter}
                    onChange={(event) =>
                      setCategoryFilter(event.target.value as "all" | Product["category"])
                    }
                    className="h-11 w-full rounded-2xl border border-input bg-transparent px-3 text-sm outline-none"
                  >
                    <option value="all">All categories</option>
                    {PRODUCT_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as "all" | "published" | "draft")
                    }
                    className="h-11 w-full rounded-2xl border border-input bg-transparent px-3 text-sm outline-none"
                  >
                    <option value="all">All statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Drafts</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 max-h-[28rem] space-y-2 overflow-y-auto">
                {filteredProducts.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    className="flex w-full items-center justify-between rounded-[1.25rem] bg-[color:var(--color-cream)] px-4 py-3 text-left transition-colors hover:bg-muted"
                    onClick={() =>
                      document
                        .getElementById(`admin-product-${product.id}`)
                        ?.scrollIntoView({ behavior: "smooth", block: "start" })
                    }
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{product.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {product.category} | {product.published ? "Published" : "Draft"}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {product.sizes.length} sizes
                    </span>
                  </button>
                ))}

                {filteredProducts.length === 0 ? (
                  <div className="rounded-[1.25rem] bg-[color:var(--color-cream)] px-4 py-8 text-center text-sm text-muted-foreground">
                    No products match those filters.
                  </div>
                ) : null}
              </div>
            </div>
          </aside>

          <div className="space-y-6">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                id={`admin-product-${product.id}`}
                className="rounded-[2rem] border border-border p-6"
              >
                <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="eyebrow text-primary">{product.category}</p>
                    <h2 className="mt-2 font-serif text-4xl">{product.name}</h2>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <label className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm">
                      <Checkbox
                        checked={product.published}
                        onCheckedChange={(checked) =>
                          updateProduct(product.id, (current) => ({
                            ...current,
                            published: checked === true,
                          }))
                        }
                      />
                      Published
                    </label>
                    <label className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm">
                      <Checkbox
                        checked={product.featured}
                        onCheckedChange={(checked) =>
                          updateProduct(product.id, (current) => ({
                            ...current,
                            featured: checked === true,
                          }))
                        }
                      />
                      Featured
                    </label>
                    <button
                      type="button"
                      className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                      onClick={() => {
                        setEditableCatalog({
                          collections: editableCatalog.collections,
                          products: [duplicateProduct(product), ...editableCatalog.products],
                        });
                        setHasLocalEdits(true);
                      }}
                    >
                      <Copy className="mr-2 inline h-4 w-4" />
                      Duplicate
                    </button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button
                          type="button"
                          className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-destructive"
                        >
                          <Trash2 className="mr-2 inline h-4 w-4" />
                          Remove
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove {product.name}?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This deletes the product from the working catalog. Save the catalog to
                            publish the change live.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => {
                              setEditableCatalog({
                                collections: editableCatalog.collections,
                                products: editableCatalog.products.filter(
                                  (entry) => entry.id !== product.id,
                                ),
                              });
                              setHasLocalEdits(true);
                            }}
                          >
                            Delete product
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <LabeledField label="Product name">
                    <Input
                      value={product.name}
                      onChange={(event) => {
                        const nextName = event.target.value;
                        updateProduct(product.id, (current) => ({
                          ...current,
                          name: nextName,
                          slug: slugify(nextName || current.slug),
                        }));
                      }}
                      className="rounded-2xl"
                    />
                  </LabeledField>
                  <LabeledField label="Price (NGN)">
                    <Input
                      type="number"
                      min="1000"
                      step="1000"
                      value={String(product.price)}
                      onChange={(event) =>
                        updateProduct(product.id, (current) => ({
                          ...current,
                          price: Number(event.target.value || 0),
                        }))
                      }
                      className="rounded-2xl"
                    />
                  </LabeledField>
                  <LabeledField label="Category">
                    <select
                      value={product.category}
                      onChange={(event) =>
                        updateProduct(product.id, (current) => ({
                          ...current,
                          category: event.target.value as Product["category"],
                        }))
                      }
                      className="h-11 w-full rounded-2xl border border-input bg-transparent px-3 text-sm outline-none"
                    >
                      {PRODUCT_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </LabeledField>
                  <LabeledField label="Collection">
                    <select
                      value={product.collectionId}
                      onChange={(event) =>
                        updateProduct(product.id, (current) => ({
                          ...current,
                          collectionId: event.target.value,
                        }))
                      }
                      className="h-11 w-full rounded-2xl border border-input bg-transparent px-3 text-sm outline-none"
                    >
                      {editableCatalog.collections.map((collection) => (
                        <option key={collection.id} value={collection.id}>
                          {collection.name}
                        </option>
                      ))}
                    </select>
                  </LabeledField>
                  <LabeledField label="Tag">
                    <Input
                      value={product.tag ?? ""}
                      onChange={(event) =>
                        updateProduct(product.id, (current) => ({
                          ...current,
                          tag: event.target.value || undefined,
                        }))
                      }
                      className="rounded-2xl"
                      placeholder="New, Bestseller, Limited"
                    />
                  </LabeledField>
                  <LabeledField label="Sizes (comma separated)">
                    <Input
                      value={product.sizes.join(", ")}
                      onChange={(event) =>
                        updateProduct(product.id, (current) => ({
                          ...current,
                          sizes: event.target.value
                            .split(",")
                            .map((entry) => entry.trim())
                            .filter(Boolean),
                        }))
                      }
                      className="rounded-2xl"
                    />
                  </LabeledField>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
                  <LabeledField label="Description">
                    <Textarea
                      value={product.description}
                      onChange={(event) =>
                        updateProduct(product.id, (current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                      className="min-h-28 rounded-2xl"
                    />
                  </LabeledField>
                  <LabeledField label="Size guide">
                    <Textarea
                      value={product.sizeGuide}
                      onChange={(event) =>
                        updateProduct(product.id, (current) => ({
                          ...current,
                          sizeGuide: event.target.value,
                        }))
                      }
                      className="min-h-28 rounded-2xl"
                    />
                  </LabeledField>
                </div>

                <div className="mt-4">
                  <LabeledField label="Product details (one per line)">
                    <Textarea
                      value={product.details.join("\n")}
                      onChange={(event) =>
                        updateProduct(product.id, (current) => ({
                          ...current,
                          details: event.target.value
                            .split("\n")
                            .map((entry) => entry.trim())
                            .filter(Boolean),
                        }))
                      }
                      className="min-h-28 rounded-2xl"
                    />
                  </LabeledField>
                </div>

                <div className="mt-6 rounded-[1.5rem] bg-[color:var(--color-cream)] p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="eyebrow text-primary">Gallery</p>
                      <p className="text-sm text-muted-foreground">
                        Upload product images. Existing video clips stay in the gallery and can be
                        removed here when needed.
                      </p>
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm">
                      <ImagePlus className="h-4 w-4" />
                      {uploadingProductId === product.id ? "Uploading..." : "Add images"}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        disabled={uploadingProductId === product.id}
                        onChange={async (event) => {
                          try {
                            setUploadingProductId(product.id);
                            const files = await filesToUploadPayload(
                              event.target.files,
                              product.name,
                            );
                            if (files.length === 0) {
                              return;
                            }
                            const uploads = await uploadAdminImages(files);
                            updateProduct(product.id, (current) => ({
                              ...current,
                              gallery: [...current.gallery, ...uploads.images],
                            }));
                          } catch (error) {
                            toast.error(
                              error instanceof Error ? error.message : "Image upload failed",
                            );
                          } finally {
                            setUploadingProductId((current) =>
                              current === product.id ? null : current,
                            );
                            event.target.value = "";
                          }
                        }}
                      />
                    </label>
                  </div>

                  {product.gallery.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
                      No gallery media added yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                      {product.gallery.map((media) => (
                        <div key={media.id} className="space-y-2">
                          <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-background">
                            {isVideoMedia(media) ? (
                              <div className="relative h-full w-full">
                                <video
                                  src={media.url}
                                  poster={media.posterUrl}
                                  controls
                                  preload="metadata"
                                  className="h-full w-full object-cover"
                                />
                                <span className="absolute bottom-2 left-2 rounded-full bg-background/90 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-primary">
                                  Video
                                </span>
                              </div>
                            ) : (
                              <img
                                src={getMediaPreviewUrl(media)}
                                alt={media.alt}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <button
                            type="button"
                            className="text-xs text-muted-foreground transition-colors hover:text-destructive"
                            onClick={() =>
                              updateProduct(product.id, (current) => ({
                                ...current,
                                gallery: current.gallery.filter((entry) => entry.id !== media.id),
                              }))
                            }
                          >
                            Remove media
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}

            {filteredProducts.length === 0 ? (
              <div className="rounded-[2rem] border border-dashed border-border px-6 py-20 text-center">
                <p className="font-serif text-3xl text-muted-foreground">
                  No products found for the current filters.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function LabeledField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

function AdminStatCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-[1.75rem] border border-border bg-[color:var(--color-cream)] p-5">
      <p className="eyebrow text-primary">{label}</p>
      <p className="mt-3 font-serif text-4xl leading-none">{value}</p>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{note}</p>
    </div>
  );
}
