import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Reveal, WordReveal } from "@/components/Reveal";

const storyImage = "/catalog/poise-set/08.jpg";
const promiseImage = "/catalog/holiday-bestie-set/12.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us | Maravi" },
      {
        name: "description",
        content:
          "Maravi is a Nigerian ready-to-wear house creating refined women's, kids', and twinning pieces with quiet structure and ease.",
      },
      { property: "og:title", content: "About Us | Maravi" },
      {
        property: "og:description",
        content: "A Nigerian ready-to-wear house rooted in soft tailoring and considered finish.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <section className="grid items-end gap-10 bg-[color:var(--color-cream)] px-6 pb-20 pt-36 md:grid-cols-12 md:px-10 md:pt-44">
        <div className="md:col-span-7 md:col-start-2">
          <Reveal from="left">
            <p className="eyebrow mb-6 text-primary">Est. Abuja, Nigeria</p>
          </Reveal>
          <h1 className="font-display text-5xl leading-[0.92] tracking-[-0.04em] sm:text-6xl md:text-[7vw]">
            <span className="block overflow-hidden">
              <WordReveal text="Clothing with" />
            </span>
            <span className="block overflow-hidden text-primary">
              <WordReveal text="quiet presence." delay={0.28} />
            </span>
          </h1>
        </div>
        <Reveal className="md:col-span-3 md:col-start-9" delay={0.38} from="right">
          <p className="text-base leading-7 text-muted-foreground">
            Maravi builds refined ready-to-wear for women, kids, and twinning moments with fabric,
            finish, and ease at the center of every piece.
          </p>
        </Reveal>
      </section>

      <section className="px-6 py-24 md:px-10">
        <Reveal from="top">
          <motion.img
            src={storyImage}
            alt="Maravi editorial look"
            className="mx-auto aspect-[4/5] w-full max-w-[1180px] rounded-[2rem] object-cover shadow-[0_30px_120px_rgba(20,12,40,0.12)] md:aspect-[16/10]"
            initial={{ scale: 1.06, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          />
        </Reveal>
      </section>

      <section className="grid gap-8 px-6 pb-32 md:grid-cols-12 md:px-10">
        <Reveal className="md:col-span-5 md:col-start-2" from="left">
          <p className="eyebrow mb-4 text-primary">The why</p>
          <h2 className="font-serif text-4xl leading-tight md:text-5xl">
            We make clothing that <span className="italic text-primary">moves with you</span> from
            work to occasion.
          </h2>
        </Reveal>
        <Reveal className="md:col-span-4 md:col-start-8" delay={0.2} from="right">
          <p className="text-base leading-7 text-muted-foreground">
            Every Maravi garment is shaped to feel polished without losing softness. The focus is on
            lasting silhouettes, small-run production, and pieces that can return to your wardrobe
            often rather than wait for one perfect day.
          </p>
          <div className="mt-12 grid grid-cols-3 gap-6 border-t border-border pt-8">
            {[
              { n: "13.5K", l: "Community" },
              { n: "200+", l: "Pieces shipped" },
              { n: "100%", l: "Made in Nigeria" },
            ].map((stat) => (
              <div key={stat.l}>
                <p className="font-serif text-3xl text-primary md:text-4xl">{stat.n}</p>
                <p className="eyebrow mt-2 text-muted-foreground">{stat.l}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="relative h-[60vh] overflow-hidden">
        <motion.img
          src={promiseImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1.08 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
        <div className="absolute inset-0 bg-[color:var(--color-ink)]/58" />
        <div className="relative flex h-full items-center justify-center px-6 text-center text-[color:var(--color-cream)]">
          <Reveal from="top">
            <p className="eyebrow mb-6 text-primary">The promise</p>
            <p className="max-w-3xl font-serif text-4xl leading-tight md:text-6xl">
              Better fabric. Cleaner finish. Pieces designed to outlast the trend.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
