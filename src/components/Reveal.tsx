import { motion } from "motion/react";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  className?: string;
  once?: boolean;
  from?: "bottom" | "left" | "right" | "top";
}

export function Reveal({
  children,
  delay = 0,
  y = 28,
  x = 32,
  className,
  once = true,
  from = "bottom",
}: RevealProps) {
  const hiddenState =
    from === "left"
      ? { opacity: 0, x: -x, y: 0 }
      : from === "right"
        ? { opacity: 0, x, y: 0 }
        : from === "top"
          ? { opacity: 0, y: -y, x: 0 }
          : { opacity: 0, y, x: 0 };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once, margin: "-80px" }}
      variants={{
        hidden: hiddenState,
        visible: { opacity: 1, y: 0, x: 0 },
      }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function WordReveal({
  text,
  className = "",
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span key={i} className="mr-[0.25em] inline-block overflow-hidden align-bottom">
          <motion.span
            initial={{ y: "110%" }}
            whileInView={{ y: "0%" }}
            viewport={{ once: true }}
            transition={{
              duration: 0.9,
              delay: delay + i * 0.07,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block"
          >
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
