import { Link, createFileRoute, useLocation } from "@tanstack/react-router";
import { MailCheck, ShieldCheck, Truck } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createCheckoutSession } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
});

function CheckoutPage() {
  const location = useLocation();
  const { items, subtotal, shippingFee, total } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "Nigeria",
    notes: "",
  });

  const cancelled = new URLSearchParams(location.searchStr).get("cancelled") === "1";

  if (items.length === 0) {
    return (
      <section className="px-6 py-40 md:px-10">
        <div className="mx-auto max-w-3xl rounded-[2rem] border border-dashed border-border px-8 py-24 text-center">
          <p className="font-serif text-4xl">Your bag is empty.</p>
          <p className="mt-5 text-muted-foreground">Add a product before moving to checkout.</p>
          <Link to="/shop" className="mt-8 inline-flex">
            <Button size="lg" className="rounded-full px-8">
              Return to shop
            </Button>
          </Link>
        </div>
      </section>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      const session = await createCheckoutSession({
        customer: form,
        items,
      });

      window.location.href = session.url;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to start checkout");
      setSubmitting(false);
    }
  }

  return (
    <section className="px-6 pb-32 pt-32 md:px-10 md:pb-28 md:pt-36">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-primary">Checkout</p>
            <h1 className="mt-4 font-serif text-5xl md:text-6xl">Complete your order.</h1>
          </div>
          <Link to="/cart" className="eyebrow underline-grow text-muted-foreground">
            Return to bag
          </Link>
        </div>

        {cancelled ? (
          <div className="mb-8 rounded-3xl border border-primary/20 bg-primary/8 px-5 py-4 text-sm text-foreground">
            Payment was cancelled on Stripe. Your bag is still here.
          </div>
        ) : null}

        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <InfoPill
            icon={<ShieldCheck className="h-4 w-4" />}
            title="Secure Stripe payment"
            body="Card payment is completed on Stripe with encrypted checkout."
          />
          <InfoPill
            icon={<Truck className="h-4 w-4" />}
            title="Delivery from Abuja"
            body="Orders are prepared in-studio and dispatched with delivery updates."
          />
          <InfoPill
            icon={<MailCheck className="h-4 w-4" />}
            title="Confirmation by email"
            body="You'll receive order confirmation and follow-up details after payment."
          />
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <form
            id="checkout-form"
            onSubmit={handleSubmit}
            className="space-y-6 rounded-[2rem] border border-border p-6"
          >
            <FormSection
              eyebrow="Contact"
              title="Who should we reach?"
              note="Your confirmation and delivery updates will go here."
            >
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  label="First name"
                  value={form.firstName}
                  onChange={(value) => setForm((current) => ({ ...current, firstName: value }))}
                />
                <Field
                  label="Last name"
                  value={form.lastName}
                  onChange={(value) => setForm((current) => ({ ...current, lastName: value }))}
                />
                <Field
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={(value) => setForm((current) => ({ ...current, email: value }))}
                />
                <Field
                  label="Phone"
                  value={form.phone}
                  onChange={(value) => setForm((current) => ({ ...current, phone: value }))}
                />
              </div>
            </FormSection>

            <FormSection
              eyebrow="Delivery"
              title="Where should we send it?"
              note="Enter the best address for dispatch and drop-off."
            >
              <Field
                label="Address"
                value={form.address}
                onChange={(value) => setForm((current) => ({ ...current, address: value }))}
              />

              <div className="grid gap-4 md:grid-cols-3">
                <Field
                  label="City"
                  value={form.city}
                  onChange={(value) => setForm((current) => ({ ...current, city: value }))}
                />
                <Field
                  label="State"
                  value={form.state}
                  onChange={(value) => setForm((current) => ({ ...current, state: value }))}
                />
                <Field
                  label="Country"
                  value={form.country}
                  onChange={(value) => setForm((current) => ({ ...current, country: value }))}
                />
              </div>
            </FormSection>

            <FormSection
              eyebrow="Notes"
              title="Anything we should know?"
              note="Use this for delivery timing, tailoring direction, or special handling."
            >
              <div>
                <label
                  className="mb-2 block text-sm text-muted-foreground"
                  htmlFor="checkout-notes"
                >
                  Notes
                </label>
                <Textarea
                  id="checkout-notes"
                  value={form.notes}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, notes: event.target.value }))
                  }
                  placeholder="Delivery notes, preferred timing, or tailoring instructions"
                  className="min-h-32 rounded-2xl"
                />
              </div>
            </FormSection>

            <Button
              type="submit"
              size="lg"
              className="hidden h-12 rounded-full px-8 lg:inline-flex"
              disabled={submitting}
            >
              {submitting ? "Redirecting..." : "Pay with Stripe"}
            </Button>
          </form>

          <div className="h-fit rounded-[2rem] border border-border bg-[color:var(--color-cream)] p-6 lg:sticky lg:top-24">
            <p className="eyebrow text-primary">Order summary</p>
            <div className="mt-6 space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex items-center gap-4 rounded-3xl bg-background p-3"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-16 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.size} | Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-4 border-t border-border pt-6 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span>
              </div>
              <div className="flex items-center justify-between text-base font-medium">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <div className="mt-6 rounded-3xl bg-background p-4 text-sm leading-6 text-muted-foreground">
              Orders above {formatPrice(150000)} ship free within Nigeria. Confirmation is sent
              after payment, followed by delivery updates from the studio.
            </div>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 py-4 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-4">
          <div className="min-w-0">
            <p className="eyebrow text-primary">Total</p>
            <p className="font-medium">{formatPrice(total)}</p>
          </div>
          <Button
            type="submit"
            form="checkout-form"
            className="h-12 flex-1 rounded-full"
            disabled={submitting}
          >
            {submitting ? "Redirecting..." : "Pay with Stripe"}
          </Button>
        </div>
      </div>
    </section>
  );
}

function InfoPill({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-[1.75rem] border border-border bg-[color:var(--color-cream)] p-5">
      <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-background text-primary">
        {icon}
      </div>
      <p className="mt-4 font-serif text-2xl leading-tight">{title}</p>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p>
    </div>
  );
}

function FormSection({
  eyebrow,
  title,
  note,
  children,
}: {
  eyebrow: string;
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[1.75rem] bg-[color:var(--color-cream)] p-5">
      <p className="eyebrow text-primary">{eyebrow}</p>
      <h2 className="mt-3 font-serif text-3xl leading-tight">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{note}</p>
      <div className="mt-6 space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div>
      <label className="mb-2 block text-sm text-muted-foreground" htmlFor={id}>
        {label}
      </label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        className="h-11 rounded-2xl"
      />
    </div>
  );
}
