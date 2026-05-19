import { Link, createFileRoute } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/products";
import { useCart } from "@/lib/cart";

export const Route = createFileRoute("/cart")({
  component: CartPage,
});

function CartPage() {
  const { items, subtotal, shippingFee, total, removeItem, updateQuantity } = useCart();

  if (items.length === 0) {
    return (
      <section className="px-6 py-40 md:px-10">
        <div className="mx-auto max-w-3xl rounded-[2rem] border border-dashed border-border px-8 py-24 text-center">
          <p className="eyebrow text-primary">Your bag is empty</p>
          <h1 className="mt-4 font-serif text-5xl">Build your order.</h1>
          <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
            Choose a piece, select your size, and add it to the bag to begin checkout.
          </p>
          <Link to="/shop" className="mt-8 inline-flex">
            <Button size="lg" className="rounded-full px-8">
              Continue shopping
            </Button>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="px-6 pb-20 pt-32 md:px-10 md:pb-28 md:pt-36">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-primary">Bag</p>
            <h1 className="mt-4 font-serif text-5xl md:text-6xl">Review your order.</h1>
          </div>
          <Link to="/shop" className="eyebrow underline-grow text-muted-foreground">
            Keep shopping
          </Link>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <ValueCard
            title="Flexible quantities"
            body="Adjust quantities here before moving into payment."
          />
          <ValueCard
            title="Free delivery threshold"
            body={`Orders above ${formatPrice(150000)} ship free within Nigeria.`}
          />
          <ValueCard
            title="Secure checkout"
            body="Checkout continues on Stripe after you confirm your details."
          />
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-5">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="grid gap-4 rounded-[2rem] border border-border p-4 md:grid-cols-[150px_minmax(0,1fr)]"
              >
                <div className="aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-muted">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>

                <div className="flex flex-col justify-between gap-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-serif text-2xl md:text-3xl">{item.name}</p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {item.category} | Size {item.size}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.size)}
                      className="text-muted-foreground transition-colors hover:text-destructive"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="inline-flex items-center rounded-full border border-border">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                        className="px-4 py-3"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-12 text-center text-sm">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                        className="px-4 py-3"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="text-lg">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit rounded-[2rem] border border-border bg-[color:var(--color-cream)] p-6 lg:sticky lg:top-24">
            <p className="eyebrow text-primary">Summary</p>
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-4 text-base font-medium">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Link to="/checkout" className="mt-8 block">
              <Button size="lg" className="h-12 w-full rounded-full">
                Proceed to Checkout
              </Button>
            </Link>

            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              Delivery is free on orders above {formatPrice(150000)} within Nigeria.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ValueCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-[1.75rem] border border-border bg-[color:var(--color-cream)] p-5">
      <p className="font-serif text-2xl leading-tight">{title}</p>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p>
    </div>
  );
}
