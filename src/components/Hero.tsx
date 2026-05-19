import { Link } from "@tanstack/react-router";
import { motion, useInView, useScroll, useTransform } from "motion/react";
import { useEffect, useRef } from "react";

const heroVideo = "/editorial-videos/workwear-side-statement.mp4";
const heroPoster = "/catalog/side-statement-dress/01.jpg";

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const coverVideoRef = useRef<HTMLVideoElement>(null);
  const foregroundVideoRef = useRef<HTMLVideoElement>(null);
  const isInView = useInView(ref, { amount: 0.3 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  useEffect(() => {
    const videos = [coverVideoRef.current, foregroundVideoRef.current].filter(Boolean);

    if (isInView) {
      videos.forEach((video) => {
        const playPromise = video?.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => undefined);
        }
      });
      return;
    }

    videos.forEach((video) => video?.pause());
  }, [isInView]);

  return (
    <section
      ref={ref}
      className="relative min-h-[100vh] overflow-hidden bg-[color:var(--color-ink)]"
    >
      <motion.video
        ref={coverVideoRef}
        src={heroVideo}
        poster={heroPoster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        style={{ y }}
        className="absolute inset-0 h-full w-full object-cover object-center opacity-38 blur-[2px] scale-[1.03]"
        aria-hidden
      />
      <motion.video
        ref={foregroundVideoRef}
        src={heroVideo}
        poster={heroPoster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        style={{ y }}
        className="absolute inset-0 h-full w-full object-contain object-center"
        aria-hidden
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,7,16,0.88)_0%,rgba(10,7,16,0.74)_34%,rgba(10,7,16,0.44)_62%,rgba(10,7,16,0.56)_100%)]" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(42% 48% at 18% 18%, color-mix(in oklab, var(--color-primary) 18%, transparent), transparent 72%), radial-gradient(32% 38% at 84% 76%, color-mix(in oklab, var(--color-indigo-deep) 16%, transparent), transparent 70%)",
        }}
      />

      <div className="relative mx-auto flex min-h-[100vh] max-w-[1400px] items-end px-6 pb-14 pt-28 md:items-center md:px-10 md:pb-20 md:pt-36">
        <motion.div
          initial={{ opacity: 0, x: -36 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-[40rem] rounded-[2rem] border border-white/12 bg-black/18 p-6 backdrop-blur-[6px] md:p-8 lg:p-10"
        >
          <motion.p
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="eyebrow mb-5 text-white/72"
          >
            Made in Nigeria
          </motion.p>
          <h1 className="font-display text-[clamp(2.1rem,4.5vw,5rem)] font-semibold uppercase leading-[0.9] tracking-[-0.042em] text-white">
            <motion.span
              initial={{ opacity: 0, x: -64 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.95, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="block"
            >
              Maravi{"\u00A0"}Autumn
            </motion.span>
            <motion.span
              initial={{ opacity: 0, x: 64 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.95, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-1 block text-primary-soft"
            >
              Collection 2026
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.42 }}
            className="mt-6 max-w-xl text-base leading-7 text-white/78 md:text-lg"
          >
            Ready-to-wear in linen and soft tailoring for women, kids, and twinning. Crafted with
            ease, structure, and the kind of quiet confidence that carries from work to occasion.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.56 }}
            className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center"
          >
            <Link
              to="/shop"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-primary px-7 py-4 text-xs uppercase tracking-[0.26em] text-primary-foreground transition-all duration-500 hover:bg-[color:var(--color-ink)]"
            >
              Shop the drop
              <span className="transition-transform duration-500 group-hover:translate-x-1">
                -&gt;
              </span>
            </Link>
            <Link
              to="/collections"
              className="inline-flex items-center justify-center rounded-full border border-white/30 px-7 py-4 text-xs uppercase tracking-[0.26em] text-white transition-colors duration-500 hover:border-white hover:text-white"
            >
              View collections
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
