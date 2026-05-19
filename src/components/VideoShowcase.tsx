import { Link } from "@tanstack/react-router";
import { motion, useInView } from "motion/react";
import { useEffect, useRef } from "react";
import { Reveal } from "./Reveal";

const reels = [
  {
    title: "The Poise Set",
    note: "Quiet tailoring, wide-leg ease, and premium linen in motion.",
    src: "/catalog/poise-set/11.mp4",
    poster: "/catalog/poise-set/01.jpg",
    span: "md:col-span-2",
  },
  {
    title: "The Refined Shirt Dress",
    note: "Boss lady energy with a softer, fluid finish.",
    src: "/catalog/refined-shirt-dress/09.mp4",
    poster: "/catalog/refined-shirt-dress/08.jpg",
    span: "md:col-span-1",
  },
  {
    title: "The Power Pleat Dress",
    note: "Pink structure, movement, and statement volume.",
    src: "/editorial-videos/power-pleat-pink.mp4",
    poster: "/catalog/linen-maxi-dress/04.jpg",
    span: "md:col-span-1",
  },
  {
    title: "The Side Statement Dress",
    note: "Workwear lines with an off-beat attitude and all-day comfort.",
    src: "/catalog/side-statement-dress/04.mp4",
    poster: "/catalog/side-statement-dress/01.jpg",
    span: "md:col-span-2",
  },
] as const;

function ScrollAutoVideo({ src, poster, title }: { src: string; poster: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const isInView = useInView(ref, { amount: 0.45, margin: "-5% 0px -5% 0px" });

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    if (isInView) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => undefined);
      }
      return;
    }

    video.pause();
  }, [isInView]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      controls
      preload="none"
      className="h-full w-full object-contain object-center transition-transform duration-700 group-hover:scale-[1.02]"
      aria-label={title}
    />
  );
}

export function VideoShowcase() {
  return (
    <section className="relative overflow-hidden bg-background px-6 py-24 md:px-10 md:py-32">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(40% 50% at 8% 18%, color-mix(in oklab, var(--color-primary) 16%, transparent), transparent 72%), radial-gradient(35% 40% at 92% 72%, color-mix(in oklab, var(--color-indigo-deep) 12%, transparent), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-[1400px]">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
          <Reveal from="left">
            <motion.p
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="eyebrow mb-4 text-primary"
            >
              In Motion
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.95, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-5xl leading-[0.92] tracking-[-0.03em] md:text-7xl"
            >
              Autumn, filmed.
              <br />
              <span className="text-primary">See the drape move.</span>
            </motion.h2>
          </Reveal>

          <Reveal from="right" delay={0.08} className="lg:pl-16">
            <motion.p
              initial={{ opacity: 0, x: 26 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-2xl text-base leading-7 text-muted-foreground"
            >
              Beyond stills, these editorial clips show how the collection shifts with movement,
              light, and fabric weight. Watch the silhouettes relax, swing, and hold shape before
              you shop.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.8, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link to="/shop" className="mt-6 inline-flex eyebrow underline-grow">
                Explore the collection
              </Link>
            </motion.div>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {reels.map((reel, index) => (
            <Reveal
              key={reel.title}
              from={index % 3 === 0 ? "left" : index % 3 === 1 ? "top" : "right"}
              delay={index * 0.05}
              className={reel.span}
            >
              <motion.article
                whileHover={{ y: -8 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="group h-full overflow-hidden rounded-[2rem] border border-border bg-[color:var(--color-cream)] shadow-[0_20px_80px_rgba(30,20,50,0.08)]"
              >
                <div className="relative flex min-h-[30rem] items-center justify-center overflow-hidden bg-[color:var(--color-ink)] md:min-h-[38rem] lg:min-h-[42rem]">
                  <ScrollAutoVideo src={reel.src} poster={reel.poster} title={reel.title} />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                </div>

                <div className="space-y-3 p-6">
                  <motion.h3
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{
                      duration: 0.8,
                      delay: 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="font-display text-3xl leading-none md:text-5xl"
                  >
                    {reel.title}
                  </motion.h3>
                  <motion.p
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{
                      duration: 0.82,
                      delay: 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="max-w-lg text-sm leading-6 text-muted-foreground"
                  >
                    {reel.note}
                  </motion.p>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
