import { Link } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Reveal } from "./Reveal";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCart } from "@/lib/cart";
import { formatPrice, getPrimaryImage, products, type Product } from "@/lib/products";
import { useCatalogQuery } from "@/lib/queries";

function QuickAddSheet({
  open,
  onOpenChange,
  product,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
}) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? "");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!open) return;
    setSelectedSize(product.sizes[0] ?? "");
    setQuantity(1);
  }, [open, product]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto px-0 sm:max-w-lg">
        <div className="space-y-6 px-5 pb-6 pt-10 sm:px-6">
          <SheetHeader className="pr-8">
            <p className="eyebrow text-primary">{product.category}</p>
            <SheetTitle className="font-display text-3xl leading-none md:text-4xl">
              {product.name}
            </SheetTitle>
            <SheetDescription className="max-w-md text-sm leading-6">
              Choose a size, set your quantity, and add this piece straight to the bag.
            </SheetDescription>
          </SheetHeader>

          <div className="overflow-hidden rounded-[1.75rem] bg-[color:var(--color-cream)]">
            <img
              src={getPrimaryImage(product)}
              alt={product.name}
              className="aspect-[4/5] h-full w-full object-cover"
            />
          </div>

          <div className="rounded-[1.75rem] border border-border bg-[color:var(--color-cream)] p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-serif text-2xl leading-tight">{product.name}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {product.description}
                </p>
              </div>
              <p className="whitespace-nowrap text-base font-medium">
                {formatPrice(product.price)}
              </p>
            </div>

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between gap-4">
                <p className="eyebrow text-primary">Size</p>
                <p className="text-xs text-muted-foreground">{product.sizeGuide}</p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                      selectedSize === size
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:border-primary/45 hover:text-primary"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex items-center self-start rounded-full border border-border bg-background">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="px-4 py-3"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-12 text-center text-sm">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(10, value + 1))}
                  className="px-4 py-3"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <p className="text-sm text-muted-foreground">
                Total:{" "}
                <span className="font-medium text-foreground">
                  {formatPrice(product.price * quantity)}
                </span>
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <Button
                type="button"
                className="h-12 rounded-full"
                disabled={!selectedSize}
                onClick={() => {
                  addItem(product, selectedSize, quantity);
                  onOpenChange(false);
                }}
              >
                Add to bag
              </Button>
              <Link
                to="/product/$productId"
                params={{ productId: product.id }}
                className="inline-flex items-center justify-center rounded-full border border-border px-5 py-3 text-sm transition-colors hover:border-primary hover:text-primary"
                onClick={() => onOpenChange(false)}
              >
                View full details
              </Link>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function ProductCard({
  product,
  index = 0,
  showQuickAdd = true,
}: {
  product: Product;
  index?: number;
  showQuickAdd?: boolean;
}) {
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.8, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="group flex h-full flex-col"
      >
        <Link to="/product/$productId" params={{ productId: product.id }} className="block">
          <div className="relative mb-4 overflow-hidden rounded-[1.75rem] bg-muted">
            <div className="aspect-[4/5]">
              <motion.img
                src={getPrimaryImage(product)}
                alt={product.name}
                loading="lazy"
                className="h-full w-full object-cover"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            {product.tag ? (
              <span className="absolute left-4 top-4 rounded-full bg-background/88 px-3 py-1.5 eyebrow text-primary backdrop-blur">
                {product.tag}
              </span>
            ) : null}
            <motion.div
              initial={{ y: "100%" }}
              whileHover={{ y: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-x-0 bottom-0 bg-[color:var(--color-ink)] py-4 text-center eyebrow text-[color:var(--color-cream)]"
            >
              View details
            </motion.div>
          </div>
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Link to="/product/$productId" params={{ productId: product.id }} className="block">
                <p className="font-serif text-xl leading-tight md:text-2xl">{product.name}</p>
              </Link>
              <p className="mt-2 eyebrow text-muted-foreground">{product.category}</p>
            </div>
            <p className="mt-1 whitespace-nowrap text-sm tabular-nums">
              {formatPrice(product.price)}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {showQuickAdd ? (
              <Button
                type="button"
                className="h-11 flex-1 rounded-full"
                onClick={() => setQuickAddOpen(true)}
              >
                Add to bag
              </Button>
            ) : null}

            <Link
              to="/product/$productId"
              params={{ productId: product.id }}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-border px-5 text-sm transition-colors hover:border-primary hover:text-primary"
            >
              Details
            </Link>
          </div>
        </div>
      </motion.article>

      {showQuickAdd ? (
        <QuickAddSheet open={quickAddOpen} onOpenChange={setQuickAddOpen} product={product} />
      ) : null}
    </>
  );
}

export function FeaturedProducts() {
  const catalogQuery = useCatalogQuery();
  const list = catalogQuery.data?.products ?? products;
  const featured = list.filter((product) => product.featured && product.published);
  const remainder = list.filter((product) => !featured.some((entry) => entry.id === product.id));
  const displayProducts = [...featured, ...remainder].slice(0, 8);

  return (
    <section className="bg-[color:var(--color-cream)] px-6 py-24 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <Reveal from="left">
            <p className="eyebrow mb-3 text-primary">This week</p>
            <h2 className="font-serif text-4xl leading-[0.95] tracking-[-0.02em] md:text-6xl lg:text-7xl">
              New arrivals.
            </h2>
          </Reveal>
          <Reveal from="right" delay={0.12} className="lg:pl-10">
            <div className="max-w-xl lg:ml-auto">
              <p className="text-sm leading-7 text-muted-foreground md:text-base">
                A sharper edit of the latest Maravi pieces, chosen for strong silhouettes, soft
                tailoring, and polished everyday wear. Add directly to bag or step into the full
                product story.
              </p>
              <Link to="/shop" className="mt-5 inline-flex eyebrow underline-grow">
                Shop all
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7 xl:gap-8">
          {displayProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
