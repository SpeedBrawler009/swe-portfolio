"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useSynthwaveAudio } from "@/components/SynthwaveAudioContext";
import { useGhostMeta } from "@/components/GhostContext";

const BAR_COUNT = 23;
const SIGMA = 0.095;

const WAVE_SECTIONS = [
  { id: "top", label: "Top" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
] as const;

const getScaledSection = (pos: number) => {
  const clamped = Math.min(1, Math.max(0, pos));
  const index = Math.min(
    WAVE_SECTIONS.length - 1,
    Math.round(clamped * (WAVE_SECTIONS.length - 1))
  );
  return WAVE_SECTIONS[index];
};

export function LeftScrollCompanion() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const lastPctRef = useRef(-1);
  const bandsRef = useRef<Uint8Array>(new Uint8Array(32));

  const { scrollTo } = useSmoothScroll();
  const { scrollYProgress } = useScroll();
  const { isPlaying, sampleBands } = useSynthwaveAudio();
  const { inGame } = useGhostMeta();

  const applyIdleWave = useCallback((p: number) => {
    for (let i = 0; i < BAR_COUNT; i += 1) {
      const el = barRefs.current[i];
      if (!el) continue;
      const pos = i / (BAR_COUNT - 1);
      const isMajor = i % 5 === 0;
      const dist = pos - p;
      const gaussian = Math.exp(-(dist * dist) / (2 * SIGMA * SIGMA));
      const baseScale = isMajor ? 0.34 : 0.18;
      const baseOpacity = isMajor ? 0.32 : 0.16;
      const sx = baseScale + gaussian * (1 - baseScale);
      const op = baseOpacity + gaussian * (1 - baseOpacity);
      el.style.transform = `scaleX(${sx.toFixed(3)})`;
      el.style.opacity = op.toFixed(3);
    }

    const next = Math.round(Math.min(1, Math.max(0, p)) * 100);
    if (next !== lastPctRef.current) {
      lastPctRef.current = next;
      if (percentRef.current) {
        percentRef.current.textContent = String(next).padStart(2, "0");
      }
    }
  }, []);

  // Scroll drives idle wave when music is OFF, and still updates % readout when music is ON
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!isPlaying) {
      applyIdleWave(latest);
      return;
    }
    const next = Math.round(Math.min(1, Math.max(0, latest)) * 100);
    if (next !== lastPctRef.current) {
      lastPctRef.current = next;
      if (percentRef.current) {
        percentRef.current.textContent = String(next).padStart(2, "0");
      }
    }
  });

  // Live audio-reactive wavebars loop while music plays & not in-game; resets smoothly when off
  useEffect(() => {
    if (!isPlaying || inGame) {
      applyIdleWave(scrollYProgress.get());
      return;
    }

    let rafId = 0;
    const renderAudioFrame = () => {
      const active = sampleBands(bandsRef.current);
      if (!active) {
        applyIdleWave(scrollYProgress.get());
        return;
      }

      const bands = bandsRef.current;
      const scrollP = scrollYProgress.get();

      for (let i = 0; i < BAR_COUNT; i += 1) {
        const el = barRefs.current[i];
        if (!el) continue;

        const pos = i / (BAR_COUNT - 1);
        // Mirror spectrum slightly from bass center/low outward so the rail dances symmetrically + melodically
        const mirrorDist = Math.abs(pos - 0.5) * 2; // 0 center .. 1 edges
        const binIdx = Math.min(
          18,
          Math.max(0, Math.round(mirrorDist * 14 + (i % 3)))
        );
        const energy = Math.pow((bands[binIdx] ?? 0) / 255, 0.85);

        const scrollDist = pos - scrollP;
        const gaussian = Math.exp(
          -(scrollDist * scrollDist) / (2 * SIGMA * SIGMA)
        );
        const sx = Math.min(1.22, 0.16 + gaussian * 0.25 + energy * 0.92);
        const op = Math.min(1, 0.22 + gaussian * 0.22 + energy * 0.78);

        el.style.transform = `scaleX(${sx.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
      }

      rafId = requestAnimationFrame(renderAudioFrame);
    };

    rafId = requestAnimationFrame(renderAudioFrame);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      applyIdleWave(scrollYProgress.get());
    };
  }, [applyIdleWave, inGame, isPlaying, sampleBands, scrollYProgress]);

  const handleJump = (pos: number) => {
    const target = getScaledSection(pos);
    scrollTo(target.id);
    window.history.replaceState(
      null,
      "",
      target.id === "top" ? "#" : `#${target.id}`
    );
  };

  return (
    <aside
      aria-label="Kinetic scroll and audio-reactive wavebars"
      aria-hidden={inGame}
      onMouseLeave={() => setHoveredIndex(null)}
      className={
        inGame
          ? "hidden"
          : "fixed left-4 2xl:left-7 top-28 bottom-24 z-20 hidden min-[1380px]:flex flex-col justify-between items-start w-16 select-none"
      }
    >
      <div className="flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-[0.2em] text-slate-500">
        <span
          className={
            isPlaying
              ? "h-1.5 w-1.5 rounded-full bg-fuchsia-400 shadow-[0_0_10px_rgba(232,121,249,0.95)] animate-ping"
              : "h-1.5 w-1.5 rounded-full bg-cyan-300/80 shadow-[0_0_8px_rgba(34,211,238,0.8)]"
          }
        />
        <span className={isPlaying ? "text-fuchsia-300" : undefined}>
          {isPlaying ? "SYNC" : "WAVE"}
        </span>
      </div>

      <div className="my-3 flex flex-1 flex-col justify-between items-start py-1 w-16">
        {Array.from({ length: BAR_COUNT }, (_, idx) => {
          const pos = idx / (BAR_COUNT - 1);
          const targetSection = getScaledSection(pos);
          const isHovered = hoveredIndex === idx;
          const hoverBoost =
            hoveredIndex === null
              ? 0
              : Math.exp(
                  -((idx - hoveredIndex) * (idx - hoveredIndex)) / (2 * 2.1 * 2.1)
                );

          return (
            <button
              key={idx}
              type="button"
              onMouseEnter={() => setHoveredIndex(idx)}
              onClick={() => handleJump(pos)}
              title={`Jump to ${targetSection.label}`}
              aria-label={`Jump to ${targetSection.label}`}
              className="group relative flex flex-1 min-h-[12px] w-16 items-center focus:outline-none cursor-pointer"
            >
              <span
                ref={(el) => {
                  barRefs.current[idx] = el;
                }}
                style={{ transformOrigin: "left center" }}
                className={
                  isPlaying
                    ? "pointer-events-none block h-[2.5px] w-11 rounded-full bg-gradient-to-r from-fuchsia-300 via-cyan-300 to-indigo-400 will-change-transform shadow-[0_0_8px_rgba(232,121,249,0.45)]"
                    : "pointer-events-none block h-[2px] w-11 rounded-full bg-gradient-to-r from-white via-cyan-300 to-indigo-400 will-change-transform"
                }
              />

              {hoverBoost > 0.14 && (
                <span
                  style={{
                    transform: `scaleX(${0.25 + hoverBoost * 0.75})`,
                    opacity: hoverBoost * 0.6,
                    transformOrigin: "left center",
                  }}
                  className="pointer-events-none absolute left-0 block h-[2px] w-11 rounded-full bg-white transition-transform duration-150"
                />
              )}

              {isHovered && (
                <span
                  className={
                    isPlaying
                      ? "pointer-events-none absolute left-14 whitespace-nowrap rounded-md border border-fuchsia-400/35 bg-[#090d16]/95 px-2 py-0.5 text-[10px] font-mono text-fuchsia-200 shadow-lg"
                      : "pointer-events-none absolute left-14 whitespace-nowrap rounded-md border border-cyan-400/30 bg-[#090d16]/95 px-2 py-0.5 text-[10px] font-mono text-cyan-200 shadow-lg"
                  }
                >
                  {targetSection.label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="text-[10px] font-mono text-slate-400 tabular-nums">
        <span
          ref={percentRef}
          className={isPlaying ? "text-fuchsia-300" : "text-cyan-300"}
        >
          00
        </span>
        <span className="text-slate-600">%</span>
      </div>
    </aside>
  );
}
