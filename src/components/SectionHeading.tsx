"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type HeadingAccent = "cyan" | "indigo" | "emerald" | "amber" | "white";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
  align?: "left" | "center";
  accent?: HeadingAccent;
}

const ACCENT_STYLES: Record<
  HeadingAccent,
  { badge: string; dot: string }
> = {
  cyan: {
    badge: "border-cyan-400/30 bg-cyan-400/10 text-cyan-200",
    dot: "bg-cyan-300",
  },
  indigo: {
    badge: "border-indigo-400/30 bg-indigo-400/10 text-indigo-200",
    dot: "bg-indigo-300",
  },
  emerald: {
    badge: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
    dot: "bg-emerald-300",
  },
  amber: {
    badge: "border-amber-400/30 bg-amber-400/10 text-amber-200",
    dot: "bg-amber-300",
  },
  white: {
    badge: "border-white/25 bg-white/[0.08] text-white",
    dot: "bg-white",
  },
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  accent = "cyan",
}: SectionHeadingProps) {
  const style = ACCENT_STYLES[accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className={
        align === "center"
          ? "mx-auto max-w-2xl text-center mb-9 md:mb-14"
          : "max-w-2xl mb-9 md:mb-14"
      }
    >
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-mono uppercase tracking-widest mb-4",
          style.badge,
          align === "center" && "mx-auto"
        )}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
        {eyebrow}
      </div>
      <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white">
        {title}
      </h2>
      <p className="mt-3 text-base sm:text-lg text-slate-300/90 leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}
