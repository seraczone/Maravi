import { createFileRoute } from "@tanstack/react-router";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { Reveal, WordReveal } from "@/components/Reveal";
import { defaultSiteSettings } from "@/lib/products";
import { useSiteSettingsQuery } from "@/lib/queries";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      {
        title: "Contact - Maravi",
      },
      {
        name: "description",
        content: "Get in touch with Maravi for orders, custom pieces and wholesale enquiries.",
      },
      {
        property: "og:title",
        content: "Contact - Maravi",
      },
      {
        property: "og:description",
        content: "Reach the Maravi atelier.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const siteSettingsQuery = useSiteSettingsQuery();
  const siteSettings = siteSettingsQuery.data ?? defaultSiteSettings;

  return (
    <section className="min-h-screen bg-[color:var(--color-cream)] px-6 pb-32 pt-36 md:px-10 md:pt-44">
      <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="eyebrow mb-6 text-primary">Say hello</p>
          <h1 className="font-serif text-6xl leading-[0.9] tracking-[-0.03em] md:text-[8vw]">
            <span className="block overflow-hidden">
              <WordReveal text="Let's stitch" />
            </span>
            <span className="block overflow-hidden italic text-primary">
              <WordReveal text="something." delay={0.3} />
            </span>
          </h1>
          <Reveal delay={0.5}>
            <p className="mt-8 max-w-md leading-relaxed text-muted-foreground">
              Whether it is a custom piece, a Mummy and Me set, or a wholesale enquiry, we would
              love to hear from you.
            </p>
          </Reveal>

          <Reveal delay={0.7} className="mt-12 space-y-6">
            <a href="https://instagram.com/maravi.ng" className="group flex items-center gap-4">
              <Instagram className="h-5 w-5 text-primary" />
              <span className="font-serif text-2xl transition-colors group-hover:text-primary">
                @maravi.ng
              </span>
            </a>
            <a
              href={`mailto:${siteSettings.contactEmail}`}
              className="group flex items-center gap-4"
            >
              <Mail className="h-5 w-5 text-primary" />
              <span className="font-serif text-2xl transition-colors group-hover:text-primary">
                {siteSettings.contactEmail}
              </span>
            </a>
            <div className="flex items-center gap-4">
              <Phone className="h-5 w-5 text-primary" />
              <span className="font-serif text-2xl">{siteSettings.contactPhone}</span>
            </div>
            <div className="flex items-center gap-4">
              <MapPin className="h-5 w-5 text-primary" />
              <span className="font-serif text-2xl">{siteSettings.contactAddress}</span>
            </div>
          </Reveal>
        </div>

        <Reveal className="md:col-span-5" delay={0.3}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              alert("Thank you. We will be in touch.");
            }}
            className="space-y-6 border border-border bg-background p-8 md:p-10"
          >
            <Field label="Your name" id="name" />
            <Field label="Email" id="email" type="email" />
            <Field label="What can we make for you?" id="msg" textarea />
            <button className="eyebrow w-full bg-primary py-4 text-primary-foreground transition-colors duration-500 hover:bg-[color:var(--color-ink)]">
              Send message
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

function Field({
  label,
  id,
  type = "text",
  textarea = false,
}: {
  label: string;
  id: string;
  type?: string;
  textarea?: boolean;
}) {
  const className =
    "w-full border-b border-border bg-transparent py-3 text-base outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary";

  return (
    <div>
      <label htmlFor={id} className="eyebrow mb-2 block text-muted-foreground">
        {label}
      </label>
      {textarea ? (
        <textarea id={id} rows={4} className={`${className} resize-none`} required />
      ) : (
        <input id={id} type={type} className={className} required />
      )}
    </div>
  );
}
