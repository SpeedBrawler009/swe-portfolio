"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { motion, type MotionValue } from "framer-motion";

export type FaceExpr =
  | "idle"
  | "angry"
  | "rage"
  | "happy"
  | "excited"
  | "smug"
  | "suspicious"
  | "curious"
  | "shocked"
  | "wink"
  | "heart"
  | "shades"
  | "nerd"
  | "mischief"
  | "super"
  | "sleepy"
  | "dizzy"
  | "gameover"
  | "turbo"
  | "loading"
  | "glitch";

export type GhostPowerState = "on" | "dying" | "off" | "booting";

export type GhostSfxKind =
  | "chirp"
  | "poke"
  | "happy"
  | "angry"
  | "coin"
  | "shutdown"
  | "boot";

export const EXPR_COLOR: Record<FaceExpr, string> = {
  idle: "#22d3ee",
  angry: "#f43f5e",
  rage: "#ef4444",
  happy: "#34d399",
  excited: "#4ade80",
  smug: "#38bdf8",
  suspicious: "#fbbf24",
  curious: "#60a5fa",
  shocked: "#fde047",
  wink: "#38bdf8",
  heart: "#f472b6",
  shades: "#f8fafc",
  nerd: "#67e8f9",
  mischief: "#c084fc",
  super: "#facc15",
  sleepy: "#94a3b8",
  dizzy: "#a78bfa",
  gameover: "#a78bfa",
  turbo: "#fb923c",
  loading: "#818cf8",
  glitch: "#22d3ee",
};

// Exact preserved eye geometry with softened outer corners & chamfered inner/lower brow
export const LEFT_MENACING_EYE =
  "M9 8 H18 V11 H32 V15 H46 V38 H42 V42 H13 V38 H9 Z";
export const RIGHT_MENACING_EYE =
  "M106 8 H115 V38 H111 V42 H82 V38 H78 V15 H92 V11 H106 Z";

const SHUTDOWN_LINES = [
  "Wait—YOU'RE SHUTTING ME DOWN?!",
  "NOOO! NOT THE POWER SWITCH!! X_X",
  "Et tu, Player 1?! My pixels... fading...",
  "Tell my CSS animations I loved them...",
];

const REBOOT_LINES = [
  "SYSTEM REBOOTED! Never pull that switch again!",
  "Back from CRT heaven! Did you miss me?",
  "8-BIT ONLINE. Holding a slight grudge.",
];

const PAIN_SEQUENCE: FaceExpr[] = [
  "shocked",
  "rage",
  "glitch",
  "gameover",
  "dizzy",
  "rage",
  "gameover",
  "glitch",
];

interface GhostMetaContextValue {
  powerState: GhostPowerState;
  sfxEnabled: boolean;
  inGame: boolean;
  togglePower: () => void;
  toggleSfx: () => void;
  playSfx: (kind: GhostSfxKind) => void;
  setInGame: (active: boolean) => void;
  setGhostState: (patch: {
    expr?: FaceExpr;
    comment?: string;
    blinking?: boolean;
    shadeActive?: boolean;
  }) => void;
  registerTapCallback: (cb: (() => void) | null) => void;
  triggerTap: () => void;
}

interface GhostFaceContextValue {
  expr: FaceExpr;
  comment: string;
  blinking: boolean;
  shadeActive: boolean;
}

type GhostContextValue = GhostMetaContextValue & GhostFaceContextValue;

const GhostMetaContext = createContext<GhostMetaContextValue>({
  powerState: "on",
  sfxEnabled: false,
  inGame: false,
  togglePower: () => {},
  toggleSfx: () => {},
  playSfx: () => {},
  setInGame: () => {},
  setGhostState: () => {},
  registerTapCallback: () => {},
  triggerTap: () => {},
});

const GhostFaceContext = createContext<GhostFaceContextValue>({
  expr: "idle",
  comment: "",
  blinking: false,
  shadeActive: false,
});

export function useGhostMeta() {
  return useContext(GhostMetaContext);
}

export function useGhostFace() {
  return useContext(GhostFaceContext);
}

export function useGhostCompanion(): GhostContextValue {
  const meta = useContext(GhostMetaContext);
  const face = useContext(GhostFaceContext);
  return useMemo(() => ({ ...meta, ...face }), [meta, face]);
}

export function GhostProvider({ children }: { children: ReactNode }) {
  const [powerState, setPowerState] = useState<GhostPowerState>("on");
  const [expr, setExpr] = useState<FaceExpr>("idle");
  const [comment, setComment] = useState<string>("");
  const [blinking, setBlinking] = useState(false);
  const [shadeActive, setShadeActive] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(false);
  const [inGame, setInGameState] = useState(false);

  const sfxRef = useRef(false);
  const inGameRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const tapCallbackRef = useRef<(() => void) | null>(null);
  const shutdownTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const painIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearShutdownTimers = useCallback(() => {
    shutdownTimersRef.current.forEach((t) => clearTimeout(t));
    shutdownTimersRef.current = [];
    if (painIntervalRef.current) {
      clearInterval(painIntervalRef.current);
      painIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearShutdownTimers();
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [clearShutdownTimers]);

  const ensureAudio = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtor();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const synthTone = useCallback(
    (kind: GhostSfxKind, force = false) => {
      if (inGameRef.current) return;
      if (!force && !sfxRef.current) return;
      const ctx = ensureAudio();
      if (!ctx) return;

      const now = ctx.currentTime;
      const playNote = (
        freqStart: number,
        freqEnd: number,
        startOffset: number,
        dur: number,
        type: OscillatorType = "square",
        vol = 0.04
      ) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now + startOffset);
        if (freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(
            Math.max(30, freqEnd),
            now + startOffset + dur
          );
        }
        gain.gain.setValueAtTime(vol, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(
          0.0008,
          now + startOffset + dur
        );
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + dur + 0.02);
      };

      switch (kind) {
        case "chirp":
          playNote(540, 760, 0, 0.065, "square", 0.032);
          break;
        case "poke":
          playNote(620, 880, 0, 0.055, "square", 0.038);
          playNote(880, 960, 0.055, 0.06, "square", 0.03);
          break;
        case "happy":
          playNote(523.25, 523.25, 0, 0.07, "square", 0.035);
          playNote(659.25, 659.25, 0.075, 0.07, "square", 0.035);
          playNote(783.99, 783.99, 0.15, 0.11, "square", 0.04);
          break;
        case "angry":
          playNote(195, 115, 0, 0.14, "sawtooth", 0.045);
          break;
        case "coin":
          playNote(987.77, 987.77, 0, 0.07, "square", 0.04);
          playNote(1318.51, 1318.51, 0.07, 0.16, "square", 0.042);
          break;
        case "shutdown":
          // Pain stutter + descending old tube TV capacitor whine + switch click
          playNote(320, 140, 0, 0.16, "sawtooth", 0.045);
          playNote(1550, 140, 0.25, 0.72, "sine", 0.045);
          playNote(140, 42, 1.05, 0.18, "triangle", 0.05);
          break;
        case "boot":
          playNote(220, 880, 0, 0.22, "sine", 0.038);
          playNote(784, 1046, 0.24, 0.11, "square", 0.036);
          break;
      }
    },
    [ensureAudio]
  );

  const playSfx = useCallback(
    (kind: GhostSfxKind) => {
      synthTone(kind, false);
    },
    [synthTone]
  );

  const toggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      sfxRef.current = next;
      if (next) {
        synthTone("coin", true);
      }
      return next;
    });
  }, [synthTone]);

  const setGhostState = useCallback(
    (patch: {
      expr?: FaceExpr;
      comment?: string;
      blinking?: boolean;
      shadeActive?: boolean;
    }) => {
      if (patch.expr !== undefined) setExpr(patch.expr);
      if (patch.comment !== undefined) setComment(patch.comment);
      if (patch.blinking !== undefined) setBlinking(patch.blinking);
      if (patch.shadeActive !== undefined) setShadeActive(patch.shadeActive);
    },
    []
  );

  const registerTapCallback = useCallback((cb: (() => void) | null) => {
    tapCallbackRef.current = cb;
  }, []);

  const setInGame = useCallback((active: boolean) => {
    inGameRef.current = active;
    setInGameState(active);
    if (active) {
      setShadeActive(false);
      setComment("");
      setBlinking(false);
      setExpr("idle");
    }
  }, []);

  const triggerTap = useCallback(() => {
    if (powerState === "on") {
      tapCallbackRef.current?.();
    }
  }, [powerState]);

  const togglePower = useCallback(() => {
    if (powerState === "dying" || powerState === "booting") return;

    clearShutdownTimers();

    if (powerState === "on") {
      synthTone("shutdown", false);
      setPowerState("dying");
      setShadeActive(false);
      setBlinking(false);
      const line =
        SHUTDOWN_LINES[Math.floor(Math.random() * SHUTDOWN_LINES.length)];
      setComment(line);
      setExpr("shocked");

      let step = 0;
      painIntervalRef.current = setInterval(() => {
        step += 1;
        setExpr(PAIN_SEQUENCE[step % PAIN_SEQUENCE.length]);
      }, 95);

      const tStopPain = setTimeout(() => {
        if (painIntervalRef.current) {
          clearInterval(painIntervalRef.current);
          painIntervalRef.current = null;
        }
        setExpr("gameover");
        setComment("");
      }, 720);

      const tOff = setTimeout(() => {
        setPowerState("off");
        setExpr("idle");
        setComment("");
        setShadeActive(false);
      }, 1480);

      shutdownTimersRef.current.push(tStopPain, tOff);
    } else if (powerState === "off") {
      synthTone("boot", false);
      setPowerState("booting");
      setExpr("glitch");
      setComment("");

      const tOnline = setTimeout(() => {
        setPowerState("on");
        setExpr("super");
        const line =
          REBOOT_LINES[Math.floor(Math.random() * REBOOT_LINES.length)];
        setComment(line);
        const tCalm = setTimeout(() => {
          setExpr((curr) => (curr === "super" ? "idle" : curr));
          setComment((curr) => (curr === line ? "" : curr));
        }, 2800);
        shutdownTimersRef.current.push(tCalm);
      }, 420);

      shutdownTimersRef.current.push(tOnline);
    }
  }, [clearShutdownTimers, powerState, synthTone]);

  const metaValue = useMemo<GhostMetaContextValue>(
    () => ({
      powerState,
      sfxEnabled,
      inGame,
      togglePower,
      toggleSfx,
      playSfx,
      setInGame,
      setGhostState,
      registerTapCallback,
      triggerTap,
    }),
    [
      inGame,
      playSfx,
      powerState,
      registerTapCallback,
      setGhostState,
      setInGame,
      sfxEnabled,
      togglePower,
      toggleSfx,
      triggerTap,
    ]
  );

  const faceValue = useMemo<GhostFaceContextValue>(
    () => ({
      expr,
      comment,
      blinking,
      shadeActive,
    }),
    [blinking, comment, expr, shadeActive]
  );

  return (
    <GhostMetaContext.Provider value={metaValue}>
      <GhostFaceContext.Provider value={faceValue}>
        {children}
      </GhostFaceContext.Provider>
    </GhostMetaContext.Provider>
  );
}

interface GhostPixelFaceSvgProps {
  expr: FaceExpr;
  blinking?: boolean;
  shadeActive?: boolean;
  pupilX?: MotionValue<number> | number;
  pupilY?: MotionValue<number> | number;
  clipPrefix?: string;
  className?: string;
  glowShadow?: string;
}

export function GhostPixelFaceSvg({
  expr,
  blinking = false,
  shadeActive = false,
  pupilX = 0,
  pupilY = 0,
  clipPrefix = "ghost",
  className = "h-28 w-36",
  glowShadow,
}: GhostPixelFaceSvgProps) {
  const color = EXPR_COLOR[expr];

  const renderTrackingPupil = (
    cx: number,
    cy: number,
    clipId: string,
    pupilSize = 14,
    squintOffset = 0
  ) => {
    const half = Math.floor(pupilSize / 2);
    const bevel = pupilSize >= 12 ? 2 : 1;
    const x0 = cx - half;
    const y0 = cy - half + squintOffset;
    const fullId = `${clipPrefix}-${clipId}`;
    return (
      <g clipPath={`url(#${fullId})`}>
        <motion.g style={{ x: pupilX, y: pupilY }}>
          <rect
            x={x0 + bevel}
            y={y0}
            width={pupilSize - bevel * 2}
            height={pupilSize}
            fill="#04060a"
          />
          <rect
            x={x0}
            y={y0 + bevel}
            width={pupilSize}
            height={pupilSize - bevel * 2}
            fill="#04060a"
          />
          <rect
            x={x0 + 2}
            y={y0 + 2}
            width={pupilSize >= 12 ? 5 : 4}
            height={pupilSize >= 12 ? 5 : 4}
            fill="#ffffff"
          />
          <rect
            x={x0 + pupilSize - 5}
            y={y0 + pupilSize - 5}
            width="3"
            height="3"
            fill="#e0f2fe"
            opacity="0.9"
          />
        </motion.g>
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 124 88"
      fill="none"
      shapeRendering="crispEdges"
      style={{
        filter:
          glowShadow ??
          `drop-shadow(0 0 ${shadeActive ? "16px" : "11px"} ${color}${
            shadeActive ? "85" : "55"
          })`,
      }}
      className={`${className} overflow-visible transition-[filter] duration-300`}
    >
      <defs>
        <clipPath id={`${clipPrefix}-pixel-eye-left`}>
          <path d={LEFT_MENACING_EYE} />
        </clipPath>
        <clipPath id={`${clipPrefix}-pixel-eye-right`}>
          <path d={RIGHT_MENACING_EYE} />
        </clipPath>
        <clipPath id={`${clipPrefix}-pixel-eye-left-wide`}>
          <rect x="8" y="8" width="40" height="36" />
        </clipPath>
        <clipPath id={`${clipPrefix}-pixel-eye-right-wide`}>
          <rect x="76" y="8" width="40" height="36" />
        </clipPath>
        <clipPath id={`${clipPrefix}-pixel-eye-smug-left`}>
          <rect x="10" y="18" width="36" height="24" />
        </clipPath>
        <clipPath id={`${clipPrefix}-pixel-eye-smug-right`}>
          <rect x="78" y="18" width="36" height="24" />
        </clipPath>
        <clipPath id={`${clipPrefix}-pixel-eye-squint-left`}>
          <rect x="10" y="22" width="36" height="16" />
        </clipPath>
        <clipPath id={`${clipPrefix}-pixel-eye-sleepy-left`}>
          <rect x="10" y="24" width="36" height="14" />
        </clipPath>
        <clipPath id={`${clipPrefix}-pixel-eye-sleepy-right`}>
          <rect x="78" y="24" width="36" height="14" />
        </clipPath>
      </defs>

      {/* Floating accent particles */}
      {(expr === "rage" || expr === "angry" || shadeActive) && (
        <>
          <rect x="0" y="2" width="6" height="6" fill="#ef4444" />
          <rect x="118" y="2" width="6" height="6" fill="#f97316" />
        </>
      )}
      {(expr === "super" || expr === "excited") && (
        <>
          <rect x="2" y="8" width="4" height="4" fill="#fde047" />
          <rect x="118" y="8" width="4" height="4" fill="#fde047" />
          <rect x="60" y="0" width="4" height="4" fill="#ffffff" />
        </>
      )}
      {expr === "heart" && (
        <>
          <rect x="2" y="10" width="5" height="5" fill="#f472b6" />
          <rect x="117" y="10" width="5" height="5" fill="#f472b6" />
        </>
      )}
      {expr === "sleepy" && (
        <motion.g
          animate={{ y: [0, -8, -14], opacity: [0, 1, 0] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: "easeOut" }}
        >
          <path
            d="M104 2 H116 V6 H108 V10 H116 V14 H104 V10 H112 V6 H104 Z"
            fill="#94a3b8"
          />
        </motion.g>
      )}

      {/* EYES */}
      {blinking ? (
        <>
          <rect x="10" y="26" width="36" height="5" fill={color} />
          <rect x="78" y="26" width="36" height="5" fill={color} />
        </>
      ) : expr === "rage" ? (
        <>
          <path
            d="M8 6 H18 V12 H28 V18 H38 V24 H46 V28 H38 V34 H28 V38 H18 V42 H10 V35 H20 V30 H30 V26 H20 V20 H8 Z"
            fill={color}
          />
          <path
            d="M116 6 H106 V12 H96 V18 H86 V24 H78 V28 H86 V34 H96 V38 H106 V42 H114 V35 H104 V30 H94 V26 H104 V20 H116 Z"
            fill={color}
          />
        </>
      ) : expr === "angry" ? (
        <>
          <path d={LEFT_MENACING_EYE} fill={color} />
          {renderTrackingPupil(28, 28, "pixel-eye-left", 13, 2)}
          <path d={RIGHT_MENACING_EYE} fill={color} />
          {renderTrackingPupil(96, 28, "pixel-eye-right", 13, 2)}
        </>
      ) : expr === "happy" || expr === "excited" ? (
        <>
          <path
            d="M10 34 H16 V24 H24 V16 H34 V24 H40 V34 H46 V38 H36 V28 H20 V38 H10 Z"
            fill={color}
          />
          <path
            d="M78 34 H84 V24 H92 V16 H102 V24 H108 V34 H114 V38 H104 V28 H88 V38 H78 Z"
            fill={color}
          />
        </>
      ) : expr === "heart" ? (
        <>
          <path
            d="M14 12 H22 V16 H32 V12 H40 V16 H46 V28 H40 V32 H36 V36 H32 V40 H22 V36 H18 V32 H14 V28 H10 V16 H14 Z"
            fill={color}
          />
          <rect x="16" y="18" width="5" height="5" fill="#ffffff" />
          <path
            d="M84 12 H92 V16 H102 V12 H110 V16 H114 V28 H110 V32 H106 V36 H102 V40 H92 V36 H88 V32 H84 V28 H78 V16 H84 Z"
            fill={color}
          />
          <rect x="84" y="18" width="5" height="5" fill="#ffffff" />
        </>
      ) : expr === "super" ? (
        <>
          <path
            d="M24 6 H32 V20 H46 V28 H32 V42 H24 V28 H10 V20 H24 Z"
            fill={color}
          />
          <rect x="25" y="21" width="6" height="6" fill="#ffffff" />
          <path
            d="M92 6 H100 V20 H114 V28 H100 V42 H92 V28 H78 V20 H92 Z"
            fill={color}
          />
          <rect x="93" y="21" width="6" height="6" fill="#ffffff" />
        </>
      ) : expr === "shades" ? (
        <>
          <path d="M6 14 H54 V32 H46 V38 H14 V32 H6 Z" fill="#f8fafc" />
          <path d="M70 14 H118 V32 H110 V38 H78 V32 H70 Z" fill="#f8fafc" />
          <rect x="54" y="18" width="16" height="5" fill="#94a3b8" />
          <motion.g
            animate={{ x: [0, 26, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <rect x="10" y="18" width="10" height="5" fill="#22d3ee" />
            <rect x="74" y="18" width="10" height="5" fill="#22d3ee" />
          </motion.g>
        </>
      ) : expr === "nerd" ? (
        <>
          <rect x="6" y="10" width="44" height="34" fill="#ffffff" />
          <rect x="74" y="10" width="44" height="34" fill="#ffffff" />
          <rect x="50" y="20" width="24" height="5" fill="#ffffff" />
          <rect x="10" y="14" width="36" height="26" fill={color} />
          <rect x="78" y="14" width="36" height="26" fill={color} />
          {renderTrackingPupil(28, 27, "pixel-eye-left-wide", 12)}
          {renderTrackingPupil(96, 27, "pixel-eye-right-wide", 12)}
        </>
      ) : expr === "shocked" ? (
        <>
          <rect x="8" y="8" width="40" height="36" fill={color} />
          <rect x="76" y="8" width="40" height="36" fill={color} />
          {renderTrackingPupil(28, 26, "pixel-eye-left-wide", 10)}
          {renderTrackingPupil(96, 26, "pixel-eye-right-wide", 10)}
        </>
      ) : expr === "curious" ? (
        <>
          <rect x="10" y="18" width="36" height="24" fill={color} />
          {renderTrackingPupil(28, 30, "pixel-eye-smug-left", 12)}
          <rect x="78" y="8" width="38" height="34" fill={color} />
          {renderTrackingPupil(97, 25, "pixel-eye-right-wide", 13)}
        </>
      ) : expr === "suspicious" ? (
        <>
          <rect x="10" y="22" width="36" height="16" fill={color} />
          {renderTrackingPupil(28, 30, "pixel-eye-squint-left", 10)}
          <path d={RIGHT_MENACING_EYE} fill={color} />
          {renderTrackingPupil(96, 28, "pixel-eye-right", 13)}
        </>
      ) : expr === "sleepy" ? (
        <>
          <rect x="10" y="24" width="36" height="14" fill={color} />
          <rect x="78" y="24" width="36" height="14" fill={color} />
          {renderTrackingPupil(28, 31, "pixel-eye-sleepy-left", 10)}
          {renderTrackingPupil(96, 31, "pixel-eye-sleepy-right", 10)}
        </>
      ) : expr === "dizzy" ? (
        <>
          <path
            d="M12 12 H44 V38 H18 V20 H36 V30 H24 V24 H30 V28 H28"
            stroke={color}
            strokeWidth="5"
            fill="none"
          />
          <path
            d="M80 12 H112 V38 H86 V20 H104 V30 H92 V24 H98 V28 H96"
            stroke={color}
            strokeWidth="5"
            fill="none"
          />
        </>
      ) : expr === "gameover" ? (
        <>
          <path
            d="M12 12 H18 V18 H26 V22 H30 V18 H38 V12 H44 V18 H38 V26 H34 V28 H38 V36 H44 V42 H38 V36 H30 V32 H26 V36 H18 V42 H12 V36 H18 V28 H22 V26 H18 V18 H12 Z"
            fill={color}
          />
          <path
            d="M80 12 H86 V18 H94 V22 H98 V18 H106 V12 H112 V18 H106 V26 H102 V28 H106 V36 H112 V42 H106 V36 H98 V32 H94 V36 H86 V42 H80 V36 H86 V28 H90 V26 H86 V18 H80 Z"
            fill={color}
          />
        </>
      ) : expr === "turbo" ? (
        <>
          <path
            d="M10 14 H18 V18 H28 V22 H38 V28 H28 V32 H18 V38 H10 V31 H20 V26 H20 V21 H10 Z"
            fill={color}
          />
          <path
            d="M114 14 H106 V18 H96 V22 H86 V28 H96 V32 H106 V38 H114 V31 H104 V26 H104 V21 H114 Z"
            fill={color}
          />
        </>
      ) : expr === "wink" ? (
        <>
          <path d={LEFT_MENACING_EYE} fill={color} />
          {renderTrackingPupil(28, 27, "pixel-eye-left", 13)}
          <path
            d="M78 28 H86 V22 H106 V28 H114 V34 H102 V28 H90 V34 H78 Z"
            fill={color}
          />
        </>
      ) : expr === "loading" ? (
        <>
          <rect x="10" y="20" width="36" height="14" fill={color} opacity="0.35" />
          <rect x="78" y="20" width="36" height="14" fill={color} opacity="0.35" />
          <motion.rect
            x="10"
            y="20"
            width="12"
            height="14"
            fill={color}
            animate={{ x: [10, 34, 10] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.rect
            x="78"
            y="20"
            width="12"
            height="14"
            fill={color}
            animate={{ x: [78, 102, 78] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
          />
        </>
      ) : expr === "glitch" ? (
        <>
          <rect x="8" y="18" width="36" height="11" fill={color} />
          <rect x="80" y="24" width="34" height="9" fill="#f472b6" />
          <rect x="2" y="25" width="120" height="3" fill="#ffffff" opacity="0.55" />
        </>
      ) : expr === "smug" ? (
        <>
          <path d="M10 18 H46 V42 H10 Z" fill={color} />
          {renderTrackingPupil(28, 30, "pixel-eye-smug-left", 13)}
          <path d="M78 18 H114 V42 H78 Z" fill={color} />
          {renderTrackingPupil(96, 30, "pixel-eye-smug-right", 13)}
        </>
      ) : expr === "mischief" ? (
        <>
          <path d={LEFT_MENACING_EYE} fill={color} />
          {renderTrackingPupil(28, 26, "pixel-eye-left", 13)}
          <path d={RIGHT_MENACING_EYE} fill={color} />
          {renderTrackingPupil(96, 26, "pixel-eye-right", 13)}
        </>
      ) : (
        <>
          <path d={LEFT_MENACING_EYE} fill={color} />
          {renderTrackingPupil(28, 27, "pixel-eye-left", 14)}
          <path d={RIGHT_MENACING_EYE} fill={color} />
          {renderTrackingPupil(96, 27, "pixel-eye-right", 14)}
        </>
      )}

      {/* MOUTH */}
      {expr === "angry" || expr === "rage" ? (
        <path
          d="M32 70 H40 V60 H52 V70 H72 V60 H84 V70 H92 V77 H80 V68 H72 V77 H52 V68 H44 V77 H32 Z"
          fill={color}
        />
      ) : expr === "happy" ||
        expr === "excited" ||
        expr === "heart" ||
        expr === "super" ? (
        <>
          <path
            d="M32 54 H92 V64 H86 V74 H74 V79 H50 V74 H38 V64 H32 Z"
            fill="#ffffff"
          />
          <rect x="48" y="67" width="28" height="7" fill={color} />
        </>
      ) : expr === "mischief" ? (
        <path
          d="M34 62 H42 V68 H82 V62 H90 V70 H82 V76 H42 V70 H34 Z"
          fill="#ffffff"
        />
      ) : expr === "shocked" || expr === "turbo" || expr === "sleepy" ? (
        <path
          d="M48 56 H76 V76 H48 Z M54 62 V70 H70 V62 Z"
          fill="#ffffff"
          fillRule="evenodd"
        />
      ) : expr === "curious" ? (
        <rect x="64" y="60" width="14" height="12" fill="#ffffff" />
      ) : expr === "dizzy" || expr === "suspicious" ? (
        <path
          d="M36 66 H48 V60 H62 V66 H76 V60 H88 V66 H76 V72 H62 V66 H48 V72 H36 Z"
          fill={color}
        />
      ) : expr === "gameover" ? (
        <rect x="38" y="64" width="48" height="6" fill={color} />
      ) : expr === "loading" ? (
        <>
          {[38, 48, 58, 68, 78].map((mx, i) => (
            <motion.rect
              key={mx}
              x={mx}
              y="57"
              width="6"
              height="18"
              fill={color}
              animate={{ scaleY: [0.3, 1, 0.4, 0.9, 0.3] }}
              transition={{ duration: 0.55, delay: i * 0.09, repeat: Infinity }}
              style={{ transformOrigin: `${mx + 3}px 66px` }}
            />
          ))}
        </>
      ) : expr === "shades" || expr === "wink" || expr === "smug" ? (
        <path
          d="M36 66 H70 V60 H82 V53 H89 V62 H76 V71 H36 Z"
          fill="#ffffff"
        />
      ) : expr === "glitch" ? (
        <rect x="34" y="63" width="56" height="5" fill={color} />
      ) : (
        <path d="M36 64 H76 V57 H88 V64 H80 V71 H36 Z" fill="#e2e8f0" />
      )}
    </svg>
  );
}
