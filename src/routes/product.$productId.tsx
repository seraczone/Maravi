import { Link, createFileRoute } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import {
  curateProductGallery,
  formatPrice,
  getMediaPreviewUrl,
  isVideoMedia,
  products as fallbackProducts,
} from "@/lib/products";
import { useCart } from "@/lib/cart";
import { useCatalogQuery } from "@/lib/queries";

export const Route = createFileRoute("/product/$productId")({
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { productId } = Route.useParams();
  const { addItem } = useCart();
  const catalogQuery = useCatalogQuery();
  const product = (catalogQuery.data?.products ?? fallbackProducts).find(
    (entry) => entry.id === productId,
  );

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;
    setActiveMediaIndex(0);
    setSelectedSize(product.sizes[0] ?? "");
    setQuantity(1);
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return (catalogQuery.data?.products ?? fallbackProducts)
      .filter(
        (entry) =>
          entry.id !== product.id &&
          (entry.collectionId === product.collectionId || entry.category === product.category),
      )
      .slice(0, 4);
  }, [catalogQuery.data?.products, product]);

  if (!product) {
    return (
      <section className="px-6 py-40 text-center md:px-10">
        <p className="font-serif text-4xl">This piece could not be found.</p>
        <Link to="/shop" className="mt-6 inline-flex eyebrow underline-grow">
          Back to shop
        </Link>
      </section>
    );
  }

  const displayGallery = curateProductGallery(product.id, product.gallery);
  const activeMedia = displayGallery[activeMediaIndex] ?? displayGallery[0];

  return (
    <>
      <section className="px-6 pb-20 pt-32 md:px-10 md:pb-28 md:pt-36">
        <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-5">
            <div className="aspect-[4/5] overflow-hidden rounded-[2rem] bg-muted">
              {activeMedia ? (
                isVideoMedia(activeMedia) ? (
                  <video
                    src={activeMedia.url}
                    poster={activeMedia.posterUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={activeMedia.url}
                    alt={activeMedia.alt}
                    className="h-full w-full object-cover"
                  />
                )
              ) : null}
            </div>
            <div className="grid grid-cols-3 gap-4">
              {displayGallery.map((media, index) => (
                <button
                  key={media.id}
                  type="button"
                  onClick={() => setActiveMediaIndex(index)}
                  className={`aspect-[4/5] overflow-hidden rounded-3xl border ${
                    index === activeMediaIndex ? "border-primary" : "border-border"
                  }`}
                >
                  {isVideoMedia(media) ? (
                    <div className="relative h-full w-full">
                      {media.posterUrl ? (
                        <img
                          src={getMediaPreviewUrl(media)}
                          alt={media.alt}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <video
                          src={media.url}
                          muted
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                      )}
                      <span className="absolute bottom-2 left-2 rounded-full bg-background/90 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-primary">
                        Video
                      </span>
                    </div>
                  ) : (
                    <img src={media.url} alt={media.alt} className="h-full w-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:pt-8">
            <p className="eyebrow text-primary">{product.category}</p>
            <h1 className="mt-4 font-serif text-5xl leading-none md:text-6xl">{product.name}</h1>
            <p className="mt-5 text-2xl">{formatPrice(product.price)}</p>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground">
              {product.description}
            </p>

            <div className="mt-10">
              <div className="mb-4 flex items-center justify-between">
                <p className="eyebrow text-primary">Select size</p>
                <p className="text-sm text-muted-foreground">{product.sizeGuide}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                      selectedSize === size
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:border-primary/40 hover:text-primary"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="inline-flex items-center rounded-full border border-border">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="px-4 py-3 text-foreground"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-12 text-center text-sm">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(10, value + 1))}
                  className="px-4 py-3 text-foreground"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                size="lg"
                className="h-12 rounded-full px-8"
                onClick={() => addItem(product, selectedSize, quantity)}
                disabled={!selectedSize}
              >
                Add to Cart
              </Button>

              <Link to="/cart" className="eyebrow text-muted-foreground underline-grow">
                View bag
              </Link>
            </div>

            <div className="mt-12 rounded-[2rem] border border-border bg-[color:var(--color-cream)] p-6">
              <p className="eyebrow mb-4 text-primary">Made to order</p>
              <ul className="space-y-3 text-sm leading-6 text-muted-foreground">
                {product.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 ? (
        <section className="bg-[color:var(--color-cream)] px-6 py-20 md:px-10">
          <div className="mx-auto max-w-[1400px]">
            <div className="mb-12 flex items-end justify-between">
              <div>
                <p className="eyebrow mb-3 text-primary">More to consider</p>
                <h2 className="font-serif text-4xl md:text-5xl">From the same world.</h2>
              </div>
              <Link to="/shop" className="eyebrow underline-grow">
                Shop all
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-8">
              {relatedProducts.map((entry, index) => (
                <ProductCard key={entry.id} product={entry} index={index} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
