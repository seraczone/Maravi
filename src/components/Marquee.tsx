import { motion } from "motion/react";
import { Reveal } from "./Reveal";

const words = [
  "Autumn 2026",
  "Made in Nigeria",
  "Boss Lady",
  "Linen Luxe",
  "Twinning",
  "Ready-to-Wear",
  "Soft Structure",
] as const;

const atelierQuote =
  '"Maravi pieces are cut to move with the body, not fight it. Every finish, fold and seam is considered so the collection feels soft, grounded and easy to return to."';

const atelierNotes = [
  {
    title: "Cut for ease",
    body: "Shapes are built to feel polished without becoming stiff, so the collection keeps its softness even when tailored.",
  },
  {
    title: "Made in Nigeria",
    body: "Each piece is finished in small studio runs with attention to drape, balance, and repeat wear.",
  },
  {
    title: "Styled to repeat",
    body: "These are clothes meant to return to your week often, not sit in the wardrobe waiting for one perfect day.",
  },
] as const;

export function Marquee() {
  const all = [...words, ...words, ...words];
  return (
    <section className="overflow-hidden border-y border-border bg-background py-6">
      <div className="flex whitespace-nowrap marquee-track">
        {all.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="flex items-center px-8 font-serif text-3xl italic text-foreground/80 md:text-5xl"
          >
            {word}
            <span className="mx-8 text-primary">+</span>
          </span>
        ))}
      </div>
    </section>
  );
}

export function MarqueeQuote() {
  return (
    <section className="overflow-hidden bg-[color:var(--color-ink)] px-6 py-32 text-[color:var(--color-cream)] md:px-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-end">
          <Reveal from="left">
            <p className="eyebrow mb-6 text-primary">A note from the atelier</p>
            <h2 className="font-display text-5xl leading-[0.92] tracking-[-0.04em] md:text-7xl">
              Quiet detail.
              <br />
              <span className="text-white/70">Strong presence.</span>
            </h2>
            <p className="mt-7 max-w-md text-base leading-7 text-white/68">
              Maravi is built around clothing that feels calm on the body but still reads with
              confidence. The collection leans on line, fabric weight, and clean finishing rather
              than noise.
            </p>
          </Reveal>

          <div>
            <p className="font-serif text-3xl leading-[1.15] tracking-[-0.01em] md:text-5xl lg:text-6xl">
              {atelierQuote.split(" ").map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  className="mr-[0.18em] inline-block overflow-hidden align-bottom"
                >
                  <motion.span
                    initial={{ y: "110%" }}
                    whileInView={{ y: "0%" }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{
                      duration: 0.9,
                      delay: index * 0.03,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="inline-block"
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </p>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.8 }}
              className="eyebrow mt-10 text-white/55"
            >
              - The Maravi Studio | Nigeria
            </motion.p>
          </div>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {atelierNotes.map((note, index) => (
            <Reveal
              key={note.title}
              from={index === 0 ? "left" : index === 1 ? "top" : "right"}
              delay={index * 0.08}
            >
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-[1.8rem] border border-white/12 bg-white/6 p-6 backdrop-blur"
              >
                <p className="font-display text-3xl leading-none text-[color:var(--color-cream)]">
                  {note.title}
                </p>
                <p className="mt-4 text-sm leading-6 text-white/66">{note.body}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
