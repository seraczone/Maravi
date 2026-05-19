import { createFileRoute } from "@tanstack/react-router";
import { SlidersHorizontal } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { products as fallbackProducts, type Product } from "@/lib/products";
import { useCatalogQuery } from "@/lib/queries";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
] as const;

const PAGE_SIZE = 8;

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop | Maravi" },
      {
        name: "description",
        content:
          "Shop the Maravi collection of premium ready-to-wear dresses, sets, twinning looks, and kidswear.",
      },
      { property: "og:title", content: "Shop | Maravi" },
      {
        property: "og:description",
        content: "Premium ready-to-wear, made by hand in Abuja.",
      },
    ],
  }),
  component: ShopPage,
});

function toggleValue(values: string[], value: string) {
  return values.includes(value) ? values.filter((entry) => entry !== value) : [...values, value];
}

function sortList(input: Product[], sort: (typeof SORT_OPTIONS)[number]["value"]) {
  if (sort === "price-low") {
    return [...input].sort((left, right) => left.price - right.price);
  }

  if (sort === "price-high") {
    return [...input].sort((left, right) => right.price - left.price);
  }

  return [...input].sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
}

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className={`rounded-full border px-4 py-2 text-sm transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-foreground hover:border-primary/40 hover:text-primary"
      }`}
    >
      {label}
    </motion.button>
  );
}

function ShopPage() {
  const catalogQuery = useCatalogQuery();
  const sourceProducts = catalogQuery.data?.products ?? fallbackProducts;
  const categories = [...new Set(sourceProducts.map((product) => product.category))];
  const sizes = [...new Set(sourceProducts.flatMap((product) => product.sizes))];

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [sort, setSort] = useState<(typeof SORT_OPTIONS)[number]["value"]>("newest");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedSizes([]);
  };

  const hasActiveFilters = selectedCategories.length > 0 || selectedSizes.length > 0;

  const filteredProducts = useMemo(() => {
    const nextList = sourceProducts.filter((product) => {
      const categoryMatch =
        selectedCategories.length === 0 || selectedCategories.includes(product.category);
      const sizeMatch =
        selectedSizes.length === 0 || product.sizes.some((size) => selectedSizes.includes(size));

      return categoryMatch && sizeMatch;
    });

    return sortList(nextList, sort);
  }, [selectedCategories, selectedSizes, sort, sourceProducts]);

  useEffect(() => {
    setPage(1);
  }, [selectedCategories, selectedSizes, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <>
      <section className="relative overflow-hidden bg-[color:var(--color-cream)] px-6 pb-12 pt-36 md:px-10 md:pb-20 md:pt-44">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 60% at 90% 20%, color-mix(in oklab, var(--color-primary) 18%, transparent), transparent 70%)",
          }}
        />
        <div className="relative mx-auto max-w-[1400px]">
          <Reveal from="top">
            <p className="eyebrow mb-6 text-primary">
              The Atelier | {sourceProducts.length} published pieces
            </p>
          </Reveal>
          <Reveal from="left" delay={0.06}>
            <h1 className="font-serif text-5xl leading-[0.9] tracking-[-0.03em] sm:text-6xl md:text-[clamp(4.5rem,9vw,8rem)]">
              The Shop.
            </h1>
          </Reveal>
          <Reveal from="right" delay={0.12}>
            <p className="mt-6 max-w-2xl text-muted-foreground">
              Filter by category or size, sort by newest or price, and move through the collection
              page by page. Every piece is handmade to order in our Abuja studio.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-background px-6 py-10 md:px-10 md:py-16">
        <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-[290px_minmax(0,1fr)]">
          <Reveal from="left" className="hidden lg:sticky lg:top-24 lg:block lg:h-fit">
            <aside className="space-y-8 rounded-[2rem] border border-border bg-[color:var(--color-cream)] p-6">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <p className="eyebrow text-primary">Category</p>
                  <button
                    type="button"
                    onClick={() => setSelectedCategories([])}
                    className="text-xs text-muted-foreground underline-offset-4 hover:underline"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-3">
                  {categories.map((category) => (
                    <FilterChip
                      key={category}
                      label={category}
                      active={selectedCategories.includes(category)}
                      onClick={() =>
                        setSelectedCategories((current) => toggleValue(current, category))
                      }
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-4 flex items-center justify-between">
                  <p className="eyebrow text-primary">Size</p>
                  <button
                    type="button"
                    onClick={() => setSelectedSizes([])}
                    className="text-xs text-muted-foreground underline-offset-4 hover:underline"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-3">
                  {sizes.map((size) => (
                    <FilterChip
                      key={size}
                      label={size}
                      active={selectedSizes.includes(size)}
                      onClick={() => setSelectedSizes((current) => toggleValue(current, size))}
                    />
                  ))}
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.8, delay: 0.1 }}
                className="rounded-3xl bg-background p-5"
              >
                <p className="eyebrow mb-2 text-primary">Delivery</p>
                <p className="text-sm leading-6 text-muted-foreground">
                  Pieces are made to order in 7-14 days. Ready-to-ship items are marked inside each
                  product page.
                </p>
              </motion.div>
            </aside>
          </Reveal>

          <div className="space-y-8">
            <Reveal from="right">
              <div className="flex flex-col gap-4 rounded-[2rem] border border-border p-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-serif text-3xl text-foreground">
                    {filteredProducts.length} pieces
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
                  <div className="flex gap-3 lg:hidden">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setMobileFiltersOpen(true)}
                    >
                      <SlidersHorizontal className="mr-2 h-4 w-4" />
                      Filters
                    </Button>

                    {hasActiveFilters ? (
                      <Button
                        type="button"
                        variant="ghost"
                        className="rounded-full"
                        onClick={clearFilters}
                      >
                        Reset
                      </Button>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-3">
                    <label htmlFor="shop-sort" className="eyebrow text-muted-foreground">
                      Sort
                    </label>
                    <select
                      id="shop-sort"
                      value={sort}
                      onChange={(event) =>
                        setSort(event.target.value as (typeof SORT_OPTIONS)[number]["value"])
                      }
                      className="min-w-0 rounded-full border border-border bg-background px-4 py-2 text-sm outline-none transition-colors hover:border-primary/45"
                    >
                      {SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </Reveal>

            <AnimatePresence mode="popLayout">
              <motion.div
                id="shop-grid"
                key={`${sort}-${selectedCategories.join(",")}-${selectedSizes.join(",")}-${currentPage}`}
                layout
                className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:gap-x-8 md:gap-y-14 xl:grid-cols-3 2xl:grid-cols-4"
              >
                {pagedProducts.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </motion.div>
            </AnimatePresence>

            {pagedProducts.length === 0 ? (
              <Reveal from="top">
                <div className="rounded-[2rem] border border-dashed border-border px-8 py-24 text-center">
                  <p className="font-serif text-3xl text-muted-foreground">
                    No pieces match those filters yet.
                  </p>
                </div>
              </Reveal>
            ) : null}

            {totalPages > 1 ? (
              <Reveal from="top" delay={0.08}>
                <Pagination className="justify-start">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#shop-grid"
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                        onClick={(event) => {
                          event.preventDefault();
                          setPage((value) => Math.max(1, value - 1));
                        }}
                      />
                    </PaginationItem>

                    {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                      (pageNumber) => (
                        <PaginationItem key={pageNumber}>
                          <PaginationLink
                            href="#shop-grid"
                            isActive={pageNumber === currentPage}
                            onClick={(event) => {
                              event.preventDefault();
                              setPage(pageNumber);
                            }}
                          >
                            {pageNumber}
                          </PaginationLink>
                        </PaginationItem>
                      ),
                    )}

                    <PaginationItem>
                      <PaginationNext
                        href="#shop-grid"
                        className={
                          currentPage === totalPages ? "pointer-events-none opacity-50" : ""
                        }
                        onClick={(event) => {
                          event.preventDefault();
                          setPage((value) => Math.min(totalPages, value + 1));
                        }}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </Reveal>
            ) : null}
          </div>
        </div>
      </section>

      <Drawer open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader>
            <DrawerTitle>Refine the shop</DrawerTitle>
            <DrawerDescription>
              Filter by category and size, then return to the collection.
            </DrawerDescription>
          </DrawerHeader>

          <div className="space-y-8 overflow-y-auto px-4 pb-2">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <p className="eyebrow text-primary">Category</p>
                <button
                  type="button"
                  onClick={() => setSelectedCategories([])}
                  className="text-xs text-muted-foreground underline-offset-4 hover:underline"
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                {categories.map((category) => (
                  <FilterChip
                    key={category}
                    label={category}
                    active={selectedCategories.includes(category)}
                    onClick={() =>
                      setSelectedCategories((current) => toggleValue(current, category))
                    }
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between">
                <p className="eyebrow text-primary">Size</p>
                <button
                  type="button"
                  onClick={() => setSelectedSizes([])}
                  className="text-xs text-muted-foreground underline-offset-4 hover:underline"
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                {sizes.map((size) => (
                  <FilterChip
                    key={size}
                    label={size}
                    active={selectedSizes.includes(size)}
                    onClick={() => setSelectedSizes((current) => toggleValue(current, size))}
                  />
                ))}
              </div>
            </div>
          </div>

          <DrawerFooter>
            <Button
              type="button"
              className="rounded-full"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show {filteredProducts.length} pieces
            </Button>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={clearFilters}
              >
                Reset filters
              </Button>
            ) : null}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
