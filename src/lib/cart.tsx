import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { calculateOrderTotal, type CartItem, type Product, getPrimaryImage } from "@/lib/products";

const CART_STORAGE_KEY = "maravi-cart-v1";

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  addItem: (product: Product, size: string, quantity?: number) => void;
  updateQuantity: (productId: string, size: string, quantity: number) => void;
  removeItem: (productId: string, size: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart() {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function persistCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    setItems(readStoredCart());
  }, []);

  useEffect(() => {
    persistCart(items);
  }, [items]);

  const totals = useMemo(() => calculateOrderTotal(items), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.reduce((count, item) => count + item.quantity, 0),
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      total: totals.total,
      addItem(product, size, quantity = 1) {
        setItems((current) => {
          const existing = current.find(
            (item) => item.productId === product.id && item.size === size,
          );

          if (existing) {
            return current.map((item) =>
              item.productId === product.id && item.size === size
                ? { ...item, quantity: Math.min(item.quantity + quantity, 10) }
                : item,
            );
          }

          return [
            ...current,
            {
              productId: product.id,
              name: product.name,
              price: product.price,
              category: product.category,
              image: getPrimaryImage(product),
              size,
              quantity,
            },
          ];
        });

        toast.success(`${product.name} added to bag`);
      },
      updateQuantity(productId, size, quantity) {
        setItems((current) =>
          current
            .map((item) =>
              item.productId === productId && item.size === size
                ? { ...item, quantity: Math.max(1, Math.min(quantity, 10)) }
                : item,
            )
            .filter((item) => item.quantity > 0),
        );
      },
      removeItem(productId, size) {
        setItems((current) =>
          current.filter((item) => !(item.productId === productId && item.size === size)),
        );
        toast.success("Item removed from bag");
      },
      clearCart() {
        setItems([]);
      },
    }),
    [items, totals],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
