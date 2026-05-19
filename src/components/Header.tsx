import { Link, useLocation } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { useCart } from "@/lib/cart";

const nav = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/collections", label: "Collections" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const [solidHeader, setSolidHeader] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { itemCount } = useCart();
  const isHomeTop = location.pathname === "/" && !solidHeader;

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  };

  const isActive = (to: string) =>
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  const desktopLinkClass = (to: string) => {
    if (isHomeTop) {
      return isActive(to) ? "text-white" : "text-white/84 transition-colors hover:text-white";
    }

    return isActive(to)
      ? "text-primary"
      : "text-foreground/80 transition-colors hover:text-primary";
  };

  useEffect(() => {
    const onScroll = () => {
      if (location.pathname === "/") {
        const heroThreshold = Math.max(window.innerHeight - 140, 240);
        setSolidHeader(window.scrollY >= heroThreshold);
        return;
      }

      setSolidHeader(window.scrollY > 24);
    };

    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [location.pathname]);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solidHeader
          ? "border-b border-border/60 bg-background/85 backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-[1400px] items-center justify-between px-6 md:h-24 md:px-10">
        <Link to="/" onClick={scrollToTop} className="flex items-center">
          {isHomeTop ? (
            <Logo variant="light" className="h-10 md:h-14" />
          ) : (
            <Logo className="h-16 md:h-24" />
          )}
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={scrollToTop}
              className={`eyebrow underline-grow ${desktopLinkClass(item.to)}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            to="/cart"
            onClick={scrollToTop}
            className={`inline-flex items-center gap-2 transition-colors ${
              isHomeTop ? "text-white/84 hover:text-white" : "text-foreground/80 hover:text-primary"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="eyebrow hidden md:inline">Bag ({itemCount})</span>
            <span className="eyebrow md:hidden">{itemCount}</span>
          </Link>

          <button
            onClick={() => setOpen((value) => !value)}
            className={`p-2 md:hidden ${isHomeTop ? "text-white" : "text-foreground"}`}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="overflow-hidden border-t border-border bg-background md:hidden"
          >
            <nav className="flex flex-col gap-5 px-6 py-6">
              {nav.map((item, index) => (
                <motion.div
                  key={item.to}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: index * 0.06 }}
                >
                  <Link
                    to={item.to}
                    onClick={scrollToTop}
                    className="font-serif text-2xl text-foreground"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}

              <Link
                to="/cart"
                onClick={scrollToTop}
                className="font-serif text-2xl text-foreground"
              >
                Bag ({itemCount})
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
