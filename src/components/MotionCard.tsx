import { motion } from "motion/react";
import type { ReactNode } from "react";

/** Card dengan animasi masuk + hover (Motion). Hanya transform & opacity, jadi ringan. */
export function MotionCard({ children, className, index = 0, hover = true }: {
  children: ReactNode;
  className?: string;
  index?: number;
  hover?: boolean;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0, transition: { duration: 0.5, delay: index * 0.08, ease: "easeOut" } }}
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : undefined}
      viewport={{ once: true, amount: 0.2 }}
    >
      {children}
    </motion.div>
  );
}
