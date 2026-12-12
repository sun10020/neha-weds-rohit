"use client";

import { motion, type HTMLMotionProps } from "framer-motion";

interface ScrollRevealProps extends HTMLMotionProps<"div"> {
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  /** Fraction of the element that must be visible before revealing. */
  amount?: number;
}

/** Fades + lifts content into view once. Respects prefers-reduced-motion via MotionConfig. */
export function ScrollReveal({
  delay = 0,
  y = 28,
  x = 0,
  scale = 1,
  amount = 0.2,
  children,
  ...props
}: ScrollRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x, scale }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once: true, amount, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
