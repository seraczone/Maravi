import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Reveal } from "./Reveal";
import texture from "@/assets/denim-texture.jpg";

export function CraftStory() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "15%"]);

  const steps = [
    {
      n: "01",
      title: "Source",
      body: "Premium fabric selected for drape, breathability, and how softly it settles on the body.",
    },
    {
      n: "02",
      title: "Cut",
      body: "Patterns are drafted in-house to keep every line easy, intentional, and wearable.",
    },
    {
      n: "03",
      title: "Stitch",
      body: "Each piece is sewn slowly in our Abuja studio with a focus on finish and fit.",
    },
    {
      n: "04",
      title: "Finish",
      body: "The garment is pressed, checked, and signed off before it leaves the atelier.",
    },
  ] as const;

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-background px-6 py-24 md:px-10 md:py-40"
    >
      <motion.img
        src={texture}
        alt=""
        aria-hidden
        style={{ y }}
        className="absolute inset-0 h-[120%] w-full object-cover opacity-[0.08]"
      />
      <div className="relative mx-auto grid max-w-[1400px] gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Reveal from="left">
            <p className="eyebrow mb-4 text-primary">The craft</p>
            <h2 className="font-serif text-5xl leading-[0.95] tracking-[-0.02em] md:text-6xl lg:text-7xl">
              Four hands.
              <br />
              <span className="text-primary italic">One garment.</span>
            </h2>
            <p className="mt-8 max-w-md leading-relaxed text-muted-foreground">
              Each Maravi piece passes through a small chain of careful hands before it leaves Life
              Camp. No factory speed. No shortcuts. Just fabric, patience, and a finish that still
              feels personal.
            </p>
          </Reveal>
        </div>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:col-span-7 md:gap-x-12 md:gap-y-14">
          {steps.map((step, index) => (
            <Reveal key={step.n} delay={index * 0.08} from={index % 2 === 0 ? "top" : "right"}>
              <div className="border-t border-border pt-6">
                <p className="eyebrow mb-3 text-primary">{step.n}</p>
                <h3 className="mb-2 font-serif text-3xl">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
