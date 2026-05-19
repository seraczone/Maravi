import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Logo } from "./Logo";
import { subscribeToNewsletter } from "@/lib/api";
import { defaultSiteSettings } from "@/lib/products";
import { useSiteSettingsQuery } from "@/lib/queries";

function buildPhoneHref(value: string) {
  const normalized = value.replace(/[^\d+]/g, "");
  return normalized ? `tel:${normalized}` : null;
}

export function Footer() {
  const siteSettingsQuery = useSiteSettingsQuery();
  const siteSettings = siteSettingsQuery.data ?? defaultSiteSettings;
  const [email, setEmail] = useState("");

  const subscribeMutation = useMutation({
    mutationFn: (subscriberEmail: string) => subscribeToNewsletter(subscriberEmail),
    onSuccess: () => {
      setEmail("");
      toast.success("You have been added to the Maravi newsletter");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to join the newsletter");
    },
  });

  const phoneHref = buildPhoneHref(siteSettings.contactPhone);

  return (
    <footer className="bg-[color:var(--color-ink)] px-6 pb-10 pt-24 text-[color:var(--color-cream)] md:px-10">
      <div className="mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-4">
          <Logo variant="light" className="h-16 md:h-20" />
          <p className="mt-6 max-w-sm font-serif text-3xl leading-[1.15] md:text-4xl">
            Autumn, tailored.
            <br />
            <span className="opacity-60">Made in Nigeria. Worn with ease.</span>
          </p>
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/62">
            Elevated ready-to-wear for women, kids and twinning, crafted in Abuja with a focus on
            soft structure and repeat wear.
          </p>
        </div>

        <div className="sm:grid sm:grid-cols-2 sm:gap-10 lg:col-span-4 lg:grid-cols-[1fr_1fr] lg:gap-0">
          <div>
            <p className="eyebrow mb-4 opacity-50">Shop</p>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/shop" className="underline-grow">
                  Women
                </Link>
              </li>
              <li>
                <Link to="/shop" className="underline-grow">
                  Kids
                </Link>
              </li>
              <li>
                <Link to="/shop" className="underline-grow">
                  Twinning
                </Link>
              </li>
              <li>
                <Link to="/cart" className="underline-grow">
                  Bag
                </Link>
              </li>
            </ul>
          </div>

          <div className="mt-10 sm:mt-0">
            <p className="eyebrow mb-4 opacity-50">Contact</p>
            <div className="space-y-4 text-sm leading-6 text-white/72">
              <a
                href={`mailto:${siteSettings.contactEmail}`}
                className="flex items-start gap-3 transition-colors hover:text-white"
              >
                <Mail className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{siteSettings.contactEmail}</span>
              </a>
              {phoneHref ? (
                <a
                  href={phoneHref}
                  className="flex items-start gap-3 transition-colors hover:text-white"
                >
                  <Phone className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{siteSettings.contactPhone}</span>
                </a>
              ) : (
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{siteSettings.contactPhone}</span>
                </div>
              )}
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{siteSettings.contactAddress}</span>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3 text-sm text-white/72">
              <Instagram className="h-4 w-4" />
              <a href="https://instagram.com/maravi.ng" className="hover:text-white">
                @maravi.ng
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <p className="eyebrow mb-4 opacity-50">{siteSettings.newsletterHeading}</p>
          <p className="mb-5 max-w-sm text-sm leading-6 text-white/68">
            {siteSettings.newsletterDescription}
          </p>
          <form
            className="flex max-w-md flex-col gap-3 rounded-[2rem] border border-white/16 bg-white/6 p-3 sm:flex-row sm:items-center sm:rounded-full sm:p-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!email.trim()) {
                toast.error("Enter your email address first");
                return;
              }

              subscribeMutation.mutate(email.trim());
            }}
          >
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="your@email.com"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-white/40"
              required
            />
            <button
              type="submit"
              disabled={subscribeMutation.isPending}
              className="rounded-full bg-white px-5 py-3 text-xs font-medium uppercase tracking-[0.22em] text-[color:var(--color-ink)] transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:py-2"
            >
              {subscribeMutation.isPending ? "Joining..." : "Join"}
            </button>
          </form>
          <p className="mt-3 text-xs text-white/48">
            Subscribers are stored in your admin panel for follow-up and campaign use.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-16 grid max-w-[1400px] gap-3 border-t border-white/10 pt-8 text-center text-xs text-white/52 md:grid-cols-3 md:items-center">
        <p className="md:text-left">
          &copy; {new Date().getFullYear()} Maravi. {siteSettings.contactAddress}
        </p>
        <p className="md:text-center">Designed by Seraczone Technology Ltd.</p>
        <p className="md:text-right">All rights reserved.</p>
      </div>
    </footer>
  );
}
