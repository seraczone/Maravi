import { Link, createFileRoute, useLocation } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { getOrder } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";

export const Route = createFileRoute("/checkout-success")({
  component: CheckoutSuccessPage,
});

function CheckoutSuccessPage() {
  const location = useLocation();
  const { clearCart } = useCart();
  const searchParams = new URLSearchParams(location.searchStr);
  const orderId = searchParams.get("order_id") ?? "";
  const sessionId = searchParams.get("session_id");

  const orderQuery = useQuery({
    queryKey: ["order", orderId, sessionId],
    enabled: Boolean(orderId),
    queryFn: () => getOrder(orderId, sessionId),
  });

  useEffect(() => {
    if (orderQuery.data?.paymentStatus === "paid") {
      clearCart();
    }
  }, [clearCart, orderQuery.data?.paymentStatus]);

  if (!orderId) {
    return (
      <section className="px-6 py-40 text-center md:px-10">
        <p className="font-serif text-4xl">No order reference was provided.</p>
        <Link to="/shop" className="mt-8 inline-flex">
          <Button size="lg" className="rounded-full px-8">
            Back to shop
          </Button>
        </Link>
      </section>
    );
  }

  if (orderQuery.isPending) {
    return (
      <section className="px-6 py-40 text-center md:px-10">
        <p className="font-serif text-4xl">Loading your confirmation...</p>
      </section>
    );
  }

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <section className="px-6 py-40 text-center md:px-10">
        <p className="font-serif text-4xl">We could not load this order yet.</p>
        <p className="mt-4 text-muted-foreground">
          Refresh this page in a moment or contact the studio if payment has already gone through.
        </p>
      </section>
    );
  }

  const order = orderQuery.data;

  return (
    <section className="px-6 pb-20 pt-32 md:px-10 md:pb-28 md:pt-36">
      <div className="mx-auto max-w-4xl rounded-[2rem] border border-border bg-[color:var(--color-cream)] p-8">
        <p className="eyebrow text-primary">Order received</p>
        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          {order.paymentStatus === "paid" ? "Payment confirmed." : "Order submitted."}
        </h1>
        <p className="mt-5 max-w-2xl text-muted-foreground">
          Order {order.id} is now in the queue. A confirmation email
          {order.emailSentAt ? " has been sent" : " will be sent once payment is confirmed"} to{" "}
          {order.customer.email}.
        </p>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <div className="rounded-[1.75rem] bg-background p-6">
            <p className="eyebrow mb-4 text-primary">Items</p>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.size} | Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.75rem] bg-background p-6">
            <p className="eyebrow mb-4 text-primary">Delivery</p>
            <p className="text-sm leading-7 text-muted-foreground">
              {order.customer.firstName} {order.customer.lastName}
              <br />
              {order.customer.address}
              <br />
              {order.customer.city}, {order.customer.state}
              <br />
              {order.customer.country}
            </p>

            <div className="mt-8 space-y-3 border-t border-border pt-6 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span>{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</span>
              </div>
              <div className="flex items-center justify-between text-base font-medium">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link to="/shop">
            <Button size="lg" className="rounded-full px-8">
              Continue shopping
            </Button>
          </Link>
          <Link to="/contact" className="inline-flex items-center eyebrow underline-grow">
            Contact the studio
          </Link>
        </div>
      </div>
    </section>
  );
}
