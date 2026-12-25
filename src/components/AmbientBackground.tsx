"use client";

import { useEffect } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

export function AmbientBackground() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 36,
    restDelta: 0.002,
  });

  // Direct scroll-linked transforms (no extra spring tail) on GPU-composited wrappers
  const orbitalY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const orbitalRotate = useTransform(scrollYProgress, [0, 1], [0, 65]);
  const diamondY = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const diamondRotate = useTransform(scrollYProgress, [0, 1], [12, 92]);
  const prismY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const prismRotate = useTransform(scrollYProgress, [0, 1], [-15, 48]);

  // GPU-translated cursor glow (never mutates background CSS strings on mousemove)
  const pointerX = useMotionValue(-600);
  const pointerY = useMotionValue(-600);
  const smoothX = useSpring(pointerX, { stiffness: 200, damping: 30, mass: 0.4 });
  const smoothY = useSpring(pointerY, { stiffness: 200, damping: 30, mass: 0.4 });

  useEffect(() => {
    let rafId = 0;
    let lx = -600;
    let ly = -600;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lx = e.clientX;
      ly = e.clientY;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        pointerX.set(lx);
        pointerY.set(ly);
      });
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [pointerX, pointerY]);

  return (
    <>
      {/* Top scroll progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-white via-cyan-300 to-indigo-400 z-50 pointer-events-none"
      />

      {/* Deep obsidian ambient layers + crisp white shapes & patterns */}
      <div
        aria-hidden="true"
        style={{ contain: "strict" }}
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      >
        {/* Top crown pearl-white volumetric light bloom */}
        <div
          className="absolute -top-64 left-1/2 -translate-x-1/2 w-[1280px] h-[720px]"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 24%, rgba(255,255,255,0.12) 0%, rgba(226,232,240,0.055) 32%, rgba(34,211,238,0.055) 56%, transparent 78%)",
          }}
        />

        {/* Diagonal soft white light beam across upper canvas */}
        <div
          className="absolute -top-28 left-[-8%] w-[78%] h-[500px] -rotate-12"
          style={{
            background:
              "linear-gradient(105deg, transparent 15%, rgba(255,255,255,0.055) 45%, rgba(226,232,240,0.025) 60%, transparent 85%)",
          }}
        />

        {/* Mid-right soft white + violet bloom */}
        <div
          className="absolute top-[24%] -right-40 w-[680px] h-[680px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(255,255,255,0.065) 0%, rgba(129,140,248,0.07) 42%, transparent 72%)",
          }}
        />

        {/* Lower-left white + cyan radial aura */}
        <div
          className="absolute top-[55%] -left-48 w-[640px] h-[640px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(255,255,255,0.06) 0%, rgba(34,211,238,0.06) 40%, transparent 70%)",
          }}
        />

        {/* GPU-composited interactive cursor ambient glow (zero paint thrashing) */}
        <motion.div
          style={{
            x: smoothX,
            y: smoothY,
            background:
              "radial-gradient(circle at center, rgba(255, 255, 255, 0.065), rgba(34, 211, 238, 0.035) 38%, transparent 72%)",
          }}
          className="will-change-transform absolute top-0 left-0 -ml-[260px] -mt-[260px] w-[520px] h-[520px] hidden md:block pointer-events-none"
        />

        {/* Pocket 1: Top hero illuminated white architectural grid */}
        <div className="transform-gpu absolute inset-0 bg-grid-pattern [mask-image:radial-gradient(ellipse_80%_55%_at_50%_14%,#000_25%,transparent_100%)]" />

        {/* Pocket 2: Right-side masked white diamond lattice */}
        <div className="transform-gpu absolute top-[16%] right-0 w-[58%] h-[54%] bg-white-lattice [mask-image:radial-gradient(ellipse_62%_58%_at_84%_45%,#000_18%,transparent_78%)]" />

        {/* Pocket 3: Lower-left masked white dot constellation matrix */}
        <div className="transform-gpu absolute bottom-0 left-0 w-[64%] h-[55%] bg-dot-matrix [mask-image:radial-gradient(ellipse_62%_55%_at_20%_72%,#000_20%,transparent_78%)]" />

        {/* Sleek white specular horizon arc */}
        <svg
          viewBox="0 0 1440 240"
          fill="none"
          preserveAspectRatio="none"
          className="absolute top-[64px] inset-x-0 w-full h-44 opacity-70"
        >
          <defs>
            <linearGradient id="whiteHorizonArc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="28%" stopColor="#ffffff" stopOpacity="0.24" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.58" />
              <stop offset="72%" stopColor="#22d3ee" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M 0 190 Q 720 15 1440 190"
            stroke="url(#whiteHorizonArc)"
            strokeWidth="1.35"
          />
          <path
            d="M 120 212 Q 720 55 1320 212"
            stroke="url(#whiteHorizonArc)"
            strokeWidth="0.75"
            strokeDasharray="4 8"
            opacity="0.7"
          />
        </svg>

        {/* White Shape 1: Top-right crisp white orbital blueprint (hidden on mobile for 60fps scroll) */}
        <motion.div
          style={{ y: orbitalY, rotate: orbitalRotate }}
          className="hidden md:block will-change-transform absolute -top-32 -right-32 w-[620px] h-[620px] opacity-[0.34]"
        >
          <svg viewBox="0 0 600 600" fill="none" className="w-full h-full">
            <defs>
              <linearGradient id="ringGradWhite" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#ffffff" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.12" />
              </linearGradient>
            </defs>
            <circle
              cx="300"
              cy="300"
              r="256"
              stroke="url(#ringGradWhite)"
              strokeWidth="1.2"
              strokeDasharray="6 10"
            />
            <circle
              cx="300"
              cy="300"
              r="192"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="1"
            />
            <circle
              cx="300"
              cy="300"
              r="122"
              stroke="rgba(255,255,255,0.24)"
              strokeWidth="1"
              strokeDasharray="3 7"
            />
            <line
              x1="300"
              y1="20"
              x2="300"
              y2="580"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <line
              x1="20"
              y1="300"
              x2="580"
              y2="300"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <circle cx="300" cy="44" r="3.5" fill="#ffffff" />
            <circle cx="492" cy="300" r="3" fill="#ffffff" />
            <circle cx="178" cy="300" r="2.5" fill="#22d3ee" />
          </svg>
        </motion.div>

        {/* White Shape 2: Top-left floating crisp white isometric diamonds & crosshairs */}
        <motion.div
          style={{ y: diamondY, rotate: diamondRotate }}
          className="hidden md:block will-change-transform absolute top-[18%] -left-16 w-[300px] h-[300px] opacity-[0.28]"
        >
          <svg viewBox="0 0 300 300" fill="none" className="w-full h-full">
            <rect
              x="60"
              y="60"
              width="180"
              height="180"
              rx="18"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.2"
            />
            <rect
              x="95"
              y="95"
              width="110"
              height="110"
              rx="10"
              transform="rotate(45 150 150)"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="1"
              strokeDasharray="5 6"
            />
            <circle cx="150" cy="60" r="3" fill="#ffffff" />
            <circle cx="240" cy="150" r="2.5" fill="#ffffff" />
          </svg>
        </motion.div>

        {/* White Shape 3: Mid-bottom left hexagonal white wireframe constellation */}
        <motion.div
          style={{ y: prismY, rotate: prismRotate }}
          className="hidden md:block will-change-transform absolute top-[54%] -left-36 w-[480px] h-[480px] opacity-[0.26]"
        >
          <svg viewBox="0 0 500 500" fill="none" className="w-full h-full">
            <defs>
              <linearGradient id="polyWhiteGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.16" />
              </linearGradient>
            </defs>
            <polygon
              points="250,35 445,145 445,355 250,465 55,355 55,145"
              stroke="url(#polyWhiteGrad)"
              strokeWidth="1.2"
            />
            <polygon
              points="250,95 390,175 390,325 250,405 110,325 110,175"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <circle cx="250" cy="35" r="3.5" fill="#ffffff" />
            <circle cx="445" cy="145" r="3" fill="#ffffff" />
            <circle cx="110" cy="325" r="2.5" fill="#22d3ee" />
          </svg>
        </motion.div>

        {/* White Shape 4: Lower-right crisp white triangular prism & coordinate ticks */}
        <motion.div
          style={{ y: diamondY }}
          className="hidden md:block will-change-transform absolute bottom-[8%] right-[4%] w-[260px] h-[260px] opacity-[0.24]"
        >
          <svg viewBox="0 0 260 260" fill="none" className="w-full h-full">
            <polygon
              points="130,24 236,204 24,204"
              stroke="rgba(255,255,255,0.48)"
              strokeWidth="1.2"
            />
            <polygon
              points="130,66 198,184 62,184"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1"
              strokeDasharray="4 5"
            />
            <circle cx="130" cy="24" r="3" fill="#ffffff" />
            <circle cx="236" cy="204" r="2.5" fill="#ffffff" />
            <circle cx="24" cy="204" r="2.5" fill="#ffffff" />
          </svg>
        </motion.div>

        {/* Scattered crisp white '+' crosshairs and geometric markers (static opacity avoids full-viewport repaints) */}
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-45"
        >
          {/* Plus markers */}
          <path d="M180 140v12M174 146h12" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.55" />
          <path d="M1260 290v12M1254 296h12" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.5" />
          <path d="M310 640v12M304 646h12" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.45" />
          <path d="M1140 740v12M1134 746h12" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.5" />
          {/* Hollow white diamond & circle nodes */}
          <circle cx="960" cy="130" r="4" stroke="#ffffff" strokeWidth="1.1" strokeOpacity="0.45" />
          <circle cx="420" cy="460" r="3.5" stroke="#ffffff" strokeWidth="1.1" strokeOpacity="0.35" />
          <rect
            x="1080"
            y="480"
            width="8"
            height="8"
            transform="rotate(45 1084 484)"
            stroke="#ffffff"
            strokeWidth="1.1"
            strokeOpacity="0.45"
          />
        </svg>
      </div>
    </>
  );
}
