"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Gamepad2, Keyboard } from "lucide-react";
import { HollowKnightGameModal } from "@/components/HollowKnightGameModal";
import { useGhostMeta } from "@/components/GhostContext";
import { useHasPhysicalKeyboard } from "@/lib/useKeyboardDevice";

export function HollowKnightPet() {
  const [gameOpen, setGameOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { setInGame } = useGhostMeta();
  const canPlayKeyboard = useHasPhysicalKeyboard();

  const handleOpen = () => {
    if (!canPlayKeyboard) return;
    setInGame(true);
    setGameOpen(true);
  };

  const handleClose = () => {
    setGameOpen(false);
    setInGame(false);
  };

  const cardInner = (
    <>
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 h-8 w-8 bg-dot-matrix opacity-50"
      />

      <motion.div
        aria-hidden="true"
        animate={{ opacity: hovered && canPlayKeyboard ? 0.85 : 0.32 }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_55%_48%,rgba(148,163,184,0.16),rgba(34,211,238,0.1)_45%,transparent_72%)]"
      />

      {/* Top HUD Row: 03 + Play / Keyboard Only Pill */}
      <div className="relative z-10 flex items-center justify-between gap-1 w-full">
        <span className="text-[10px] font-mono text-slate-400">03</span>
        {canPlayKeyboard ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-300/35 bg-cyan-400/12 px-1.5 py-0.5 text-[9px] font-mono text-cyan-200">
            <Gamepad2 className="h-2.5 w-2.5" />
            play
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-mono text-slate-300">
            <Keyboard className="h-2.5 w-2.5 text-slate-400" />
            pc only
          </span>
        )}
      </div>

      {/* Animated Idle Knight Preview */}
      <div className="relative z-10 flex items-center justify-center my-0.5 h-14">
        <motion.div
          animate={
            hovered && canPlayKeyboard
              ? { y: [0, -3, 0], rotate: [0, -3, 3, 0] }
              : { y: [0, -1.8, 0] }
          }
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
            <svg
              viewBox="0 0 88 76"
              fill="none"
              className="h-14 w-16 overflow-visible drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
            >
              <ellipse
                cx="40"
                cy="70"
                rx="13"
                ry="2.6"
                fill="rgba(0,0,0,0.55)"
              />

              {/* Old Nail */}
              <path
                d="M17 53 L56 44 L58 46.5 L19 56 Z"
                fill="#cbd5e1"
                stroke="#090b10"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* Tiny Void Legs */}
              <path
                d="M34 61 L33 69 C33 70 36 70 36.5 69 L37.5 61 Z"
                fill="#07090d"
              />
              <path
                d="M42.5 61 L43.5 69 C44 70 47 70 47 69 L46 61 Z"
                fill="#07090d"
              />

              {/* Cloak */}
              <path
                d="M28 42 C24 47 22 57 25 63 C29 61 32 63 36 64 C40 62 44 62 48 64 C52 62 54 61 56 63 C58 57 56 47 52 42 Z"
                fill="#334155"
                stroke="#090b10"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M27 42 C33 46 47 46 53 42 C49 40 31 40 27 42 Z"
                fill="#475569"
                stroke="#090b10"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />

              {/* Iconic Horned Vessel Mask */}
              <path
                d="M25 27 C23 19 20 12 24 5 C26.5 4 29 9 30.5 14 C33.5 13 46.5 13 49.5 14 C51 9 53.5 4 56 5 C60 12 57 19 55 27 C56 36 50 43 40 43 C30 43 24 36 25 27 Z"
                fill="#f8fafc"
                stroke="#090b10"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />

              {/* Void Eyes */}
              <motion.ellipse
                cx="33.5"
                cy="30"
                rx="3.1"
                ry="4.9"
                transform="rotate(-4 33.5 30)"
                fill="#06070a"
                animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
                transition={{
                  duration: 4.5,
                  times: [0, 0.46, 0.49, 0.52, 1],
                  repeat: Infinity,
                }}
                style={{ transformOrigin: "33.5px 30px" }}
              />
              <motion.ellipse
                cx="46.5"
                cy="30"
                rx="3.1"
                ry="4.9"
                transform="rotate(4 46.5 30)"
                fill="#06070a"
                animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
                transition={{
                  duration: 4.5,
                  times: [0, 0.46, 0.49, 0.52, 1],
                  repeat: Infinity,
                }}
                style={{ transformOrigin: "46.5px 30px" }}
              />
            </svg>
        </motion.div>
      </div>

      {/* Bottom Label */}
      <div className="relative z-10 flex items-center justify-center gap-1.5 text-[11px] font-mono truncate">
        {canPlayKeyboard ? (
          <span className="text-cyan-200 truncate">Path of Pain</span>
        ) : (
          <span className="text-slate-400 truncate">Needs Keyboard</span>
        )}
      </div>
    </>
  );

  return (
    <>
      {canPlayKeyboard ? (
        <motion.button
          type="button"
          onClick={handleOpen}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 320, damping: 22 }}
          aria-label="Play Hollow Knight Path of Pain mini-platformer"
          className="group relative overflow-hidden rounded-xl border border-white/[0.14] bg-[#101522]/95 p-3.5 text-left hover:border-cyan-300/45 transition-colors cursor-pointer flex flex-col justify-between min-h-[112px] shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.07)]"
        >
          {cardInner}
        </motion.button>
      ) : (
        <div
          aria-disabled="true"
          title="Path of Pain requires a desktop device with a physical keyboard"
          className="relative overflow-hidden rounded-xl border border-white/[0.1] bg-[#101522]/85 p-3.5 text-left flex flex-col justify-between min-h-[112px] opacity-85 select-none shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.07)]"
        >
          {cardInner}
        </div>
      )}

      {canPlayKeyboard && (
        <HollowKnightGameModal
          open={gameOpen}
          onClose={handleClose}
        />
      )}
    </>
  );
}
