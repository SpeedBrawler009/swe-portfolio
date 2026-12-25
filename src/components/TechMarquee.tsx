"use client";

import { motion } from "framer-motion";

const MARQUEE_ITEMS = [
  "Java",
  "Python",
  "JavaScript",
  "Spring Boot",
  "MERN Stack",
  "Microservices",
  "MongoDB",
  "Cassandra",
  "MySQL",
  "AWS",
  "RAGs",
  "LLMs",
  "YOLO & OpenCV",
  "Socket.IO",
  "Quantum Computing",
  "Git",
];

function MarqueeHalf({ prefix }: { prefix: string }) {
  return (
    <div className="flex shrink-0 items-center gap-5 pr-5">
      {MARQUEE_ITEMS.map((item) => (
        <div
          key={`${prefix}-${item}`}
          className="flex items-center gap-5 text-xs font-mono tracking-wider"
        >
          <span className="rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1 text-slate-200 hover:border-cyan-300/45 hover:text-white transition-colors">
            {item}
          </span>
          <span className="h-1.5 w-1.5 rotate-45 bg-cyan-300/60" />
        </div>
      ))}
    </div>
  );
}

export function TechMarquee() {
  return (
    <div
      aria-hidden="true"
      className="relative mt-14 sm:mt-16 overflow-hidden border-y border-white/[0.1] bg-white/[0.025] py-3.5 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
    >
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{ willChange: "transform" }}
        className="flex w-max whitespace-nowrap"
      >
        <MarqueeHalf prefix="a" />
        <MarqueeHalf prefix="b" />
      </motion.div>
    </div>
  );
}
