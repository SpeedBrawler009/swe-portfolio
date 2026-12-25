"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeFinePointer(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(FINE_POINTER_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getFinePointerSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

function getFinePointerServerSnapshot() {
  return false;
}

const SPARK_VECTORS: ReadonlyArray<readonly [number, number, string]> = [
  [-16, -12, "#22d3ee"],
  [16, -14, "#e879f9"],
  [-14, 14, "#fde047"],
  [16, 12, "#818cf8"],
  [0, -20, "#f472b6"],
  [18, 0, "#34d399"],
];

export function PixelCursor() {
  const isFinePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getFinePointerServerSnapshot
  );

  const cursorRef = useRef<HTMLDivElement>(null);
  const sparkLayerRef = useRef<HTMLDivElement>(null);
  const hoverRingRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isFinePointer) return;

    const root = document.documentElement;
    root.classList.add("pixel-cursor-active");

    let x = -100;
    let y = -100;
    let visible = false;
    let interactive = false;
    let pressed = false;
    let rafId = 0;
    let lastTarget: HTMLElement | null = null;
    const sparkTimers = new Set<number>();

    const syncCursorTransform = () => {
      rafId = 0;
      if (lastTarget) {
        interactive = Boolean(
          lastTarget.closest(
            'a, button, input, textarea, select, [role="button"], .cursor-pointer'
          )
        );
        lastTarget = null;
      }
      const el = cursorRef.current;
      if (!el) return;
      el.style.opacity = visible ? "1" : "0";
      const scale = pressed ? 0.86 : interactive ? 1.1 : 1;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      if (hoverRingRef.current) {
        hoverRingRef.current.style.opacity = interactive ? "1" : "0";
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(syncCursorTransform);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        return;
      }
      x = e.clientX;
      y = e.clientY;
      visible = true;
      lastTarget = e.target as HTMLElement | null;
      scheduleUpdate();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        return;
      }
      pressed = true;
      x = e.clientX;
      y = e.clientY;
      visible = true;
      scheduleUpdate();

      const layer = sparkLayerRef.current;
      if (!layer) return;
      for (const [vx, vy, color] of SPARK_VECTORS) {
        const spark = document.createElement("span");
        spark.className = "pixel-click-spark fixed top-0 left-0 h-1.5 w-1.5 pointer-events-none";
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        spark.style.backgroundColor = color;
        spark.style.setProperty("--bx", `${vx}px`);
        spark.style.setProperty("--by", `${vy}px`);
        layer.appendChild(spark);
        const timerId = window.setTimeout(() => {
          sparkTimers.delete(timerId);
          spark.remove();
        }, 380);
        sparkTimers.add(timerId);
      }
    };

    const onPointerUp = () => {
      pressed = false;
      scheduleUpdate();
    };

    const onMouseLeaveWindow = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        visible = false;
        scheduleUpdate();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseout", onMouseLeaveWindow);

    return () => {
      root.classList.remove("pixel-cursor-active");
      if (rafId) cancelAnimationFrame(rafId);
      sparkTimers.forEach((id) => window.clearTimeout(id));
      sparkTimers.clear();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseout", onMouseLeaveWindow);
    };
  }, [isFinePointer]);

  if (!isFinePointer) return null;

  return (
    <>
      <div
        ref={sparkLayerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      />
      <div
        ref={cursorRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          transform: "translate3d(-100px, -100px, 0)",
          transformOrigin: "2px 2px",
        }}
        className="pointer-events-none fixed top-0 left-0 z-[10000] will-change-transform transition-[opacity] duration-100"
      >
        {/* Subtle pixel square reticle shown on clickable elements */}
        <span
          ref={hoverRingRef}
          style={{ opacity: 0 }}
          className="absolute -left-1.5 -top-1.5 h-3 w-3 border border-cyan-300/80 transition-opacity duration-150"
        />

        {/* 8-Bit Pixel Art Arrow with Animated RGB Wave */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          className="pixel-rgb-wave drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
        >
          <defs>
            <linearGradient id="pixel-cursor-rgb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="45%" stopColor="#a855f7" />
              <stop offset="80%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          {/* Dark 8-bit border */}
          <path
            d="M1 1h2v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v2H9v2H7v1H6v-2H5v-2H3v1H1V1z"
            fill="#04060d"
          />
          {/* RGB wave pixel body */}
          <path
            d="M2 2h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H7v2H6v-2H5v-1H4v1H2V2z"
            fill="url(#pixel-cursor-rgb)"
          />
          {/* Crisp white specular pixel edge */}
          <rect x="2" y="2" width="1" height="5" fill="#ffffff" fillOpacity="0.7" />
        </svg>
      </div>
    </>
  );
}
