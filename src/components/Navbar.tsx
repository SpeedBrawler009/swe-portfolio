"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import {
  Menu,
  X,
  Terminal,
  ArrowUpRight,
  Power,
  Volume2,
  VolumeX,
  Music,
  SkipForward,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import {
  EXPR_COLOR,
  GhostPixelFaceSvg,
  useGhostFace,
  useGhostMeta,
} from "@/components/GhostContext";
import { useSynthwaveAudio } from "@/components/SynthwaveAudioContext";

const NAV_ITEMS = [
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
];

function NavbarMusicControl({ compact = false }: { compact?: boolean }) {
  const { isPlaying, isLoading, currentTrack, toggleMusic, nextTrack } =
    useSynthwaveAudio();

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center h-[30px] rounded-full border transition-colors duration-200 overflow-hidden",
        compact ? "w-[60px]" : "w-[60px] xl:w-[144px]",
        isPlaying
          ? "border-fuchsia-400/45 bg-fuchsia-500/15 text-fuchsia-200 shadow-[0_0_16px_rgba(232,121,249,0.22)]"
          : "border-white/[0.12] bg-[#080c16]/75 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200"
      )}
    >
      <button
        type="button"
        onClick={toggleMusic}
        title={
          isPlaying && currentTrack
            ? `Playing: ${currentTrack.title} — ${currentTrack.artist} (click to switch off)`
            : "Play shuffled retro synthwave radio"
        }
        aria-label={
          isPlaying
            ? "Switch off synthwave music"
            : "Play retro synthwave music"
        }
        className={cn(
          "inline-flex h-full items-center gap-1.5 text-[11px] font-mono cursor-pointer focus:outline-none min-w-0",
          isPlaying
            ? "flex-1 justify-center xl:justify-start px-2"
            : "w-full justify-center px-2"
        )}
      >
        {isPlaying ? (
          <span
            className="flex shrink-0 items-end gap-[2px] h-3"
            aria-hidden="true"
          >
            <span className="w-[2px] h-2 bg-fuchsia-300 animate-pulse" />
            <span className="w-[2px] h-3 bg-cyan-300 animate-pulse" />
            <span className="w-[2px] h-1.5 bg-fuchsia-300 animate-pulse" />
          </span>
        ) : (
          <Music
            className={cn(
              "h-3.5 w-3.5 shrink-0",
              isLoading && "animate-spin text-cyan-300"
            )}
          />
        )}
        {!compact && (
          <span className="hidden xl:inline truncate">
            {isPlaying && currentTrack ? currentTrack.title : "SYNTH"}
          </span>
        )}
      </button>

      {isPlaying && (
        <>
          <span
            className="h-3.5 w-px shrink-0 bg-fuchsia-300/25"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={nextTrack}
            title="Skip to next random synthwave track"
            aria-label="Next synthwave track"
            className="flex h-full w-7 shrink-0 items-center justify-center rounded-r-full text-fuchsia-200 hover:text-white transition-colors cursor-pointer focus:outline-none"
          >
            <SkipForward className="h-3 w-3" />
          </button>
        </>
      )}
    </div>
  );
}

function NavbarGhostDock({ clipPrefix }: { clipPrefix: string }) {
  const { powerState, sfxEnabled, togglePower, toggleSfx, triggerTap } =
    useGhostMeta();
  const { expr, blinking, shadeActive } = useGhostFace();
  const ghostColor = EXPR_COLOR[expr];

  return (
    <div data-ghost-dock="true" className="flex items-center">
      {/* Compact Live Mini-Ghost + Switch on screens < 1400px (where side rail is hidden) */}
      <div
        className={cn(
          "flex min-[1400px]:hidden items-center rounded-full border p-0.5 transition-colors duration-200",
          powerState === "off"
            ? "border-white/[0.1] bg-[#080c16]/70"
            : powerState === "dying"
            ? "border-rose-400/50 bg-rose-950/40"
            : "border-white/[0.15] bg-[#080c16]/85"
        )}
      >
        <button
          type="button"
          onClick={() => {
            if (powerState === "off") {
              togglePower();
            } else {
              triggerTap();
            }
          }}
          title={
            powerState === "off"
              ? "Click to wake 8-Bit"
              : shadeActive
              ? "Tap 8-Bit to lift Dark Shade"
              : "Tap 8-Bit for reactions"
          }
          aria-label={
            powerState === "off"
              ? "Wake sleeping 8-Bit companion"
              : `Mini 8-Bit companion showing ${expr}`
          }
          className="relative flex h-7 w-9 items-center justify-center overflow-hidden rounded-l-full cursor-pointer focus:outline-none"
        >
          {powerState === "off" ? (
            <div className="flex items-center gap-1 opacity-40">
              <span className="h-[2px] w-2 rounded-full bg-slate-400" />
              <span className="h-[2px] w-2 rounded-full bg-slate-400" />
            </div>
          ) : (
            <motion.div
              animate={
                powerState === "dying"
                  ? {
                      scaleY: [1, 1.08, 0.06, 0],
                      scaleX: [1, 0.9, 1.4, 0],
                      opacity: [1, 1, 1, 0],
                    }
                  : powerState === "booting"
                  ? { scaleY: [0.05, 1], scaleX: [0.1, 1], opacity: [0, 1] }
                  : { scaleY: 1, scaleX: 1, opacity: 1 }
              }
              transition={{
                duration: powerState === "dying" ? 1.35 : 0.35,
                ease: "easeInOut",
              }}
              className="flex items-center justify-center"
            >
              <GhostPixelFaceSvg
                expr={expr}
                blinking={blinking}
                shadeActive={shadeActive}
                clipPrefix={clipPrefix}
                className="h-5 w-7"
                glowShadow={`drop-shadow(0 0 4px ${ghostColor}88)`}
              />
            </motion.div>
          )}
          {powerState === "dying" && (
            <motion.span
              aria-hidden="true"
              animate={{ scaleX: [0, 1.2, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 1.35, times: [0, 0.72, 1] }}
              className="pointer-events-none absolute h-[2px] w-8 rounded-full bg-white shadow-[0_0_8px_#22d3ee]"
            />
          )}
        </button>

        <span className="h-3.5 w-px bg-white/[0.12]" aria-hidden="true" />

        <button
          type="button"
          onClick={togglePower}
          disabled={powerState === "dying" || powerState === "booting"}
          title={powerState === "off" ? "Power ON 8-Bit" : "Shut down 8-Bit"}
          aria-label={
            powerState === "off" ? "Turn on 8-Bit ghost" : "Shut down 8-Bit ghost"
          }
          className={cn(
            "flex h-7 w-7 items-center justify-center transition-colors cursor-pointer disabled:opacity-60",
            powerState === "off"
              ? "text-slate-500 hover:text-cyan-300"
              : powerState === "dying"
              ? "text-rose-400 animate-pulse"
              : "text-cyan-300 hover:text-rose-300"
          )}
        >
          <Power className="h-3.5 w-3.5" />
        </button>

        <span className="h-3.5 w-px bg-white/[0.12]" aria-hidden="true" />

        <button
          type="button"
          onClick={toggleSfx}
          title={sfxEnabled ? "Mute 8-Bit SFX" : "Enable 8-Bit Chiptune SFX"}
          aria-label={
            sfxEnabled ? "Mute 8-Bit sound effects" : "Enable 8-Bit sound effects"
          }
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-r-full transition-colors cursor-pointer",
            sfxEnabled
              ? "text-emerald-300 hover:text-emerald-200"
              : "text-slate-500 hover:text-slate-200"
          )}
        >
          {sfxEnabled ? (
            <Volume2 className="h-3.5 w-3.5" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Wide Desktop Power Switch + Chiptune SFX Toggle (min-[1400px]) */}
      <div className="hidden min-[1400px]:inline-flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={togglePower}
          disabled={powerState === "dying" || powerState === "booting"}
          title={
            powerState === "off"
              ? "Boot up 8-Bit ghost"
              : "Switch off 8-Bit ghost"
          }
          aria-label={
            powerState === "off" ? "Turn on 8-Bit ghost" : "Shut down 8-Bit ghost"
          }
          className={cn(
            "inline-flex w-[94px] h-[30px] shrink-0 items-center justify-center gap-1.5 rounded-full border px-2 text-[11px] font-mono whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60",
            powerState === "off"
              ? "border-white/[0.1] bg-[#080c16]/70 text-slate-400 hover:border-cyan-400/35 hover:text-cyan-200"
              : powerState === "dying"
              ? "border-rose-400/50 bg-rose-500/15 text-rose-300 animate-pulse"
              : "border-cyan-400/30 bg-cyan-400/10 text-cyan-200 hover:border-rose-400/45 hover:bg-rose-500/10 hover:text-rose-200"
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full transition-colors",
              powerState === "off"
                ? "bg-slate-600"
                : powerState === "dying"
                ? "bg-rose-400"
                : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]"
            )}
          />
          <span>{powerState === "off" ? "8-BIT OFF" : "8-BIT"}</span>
          <Power className="h-3 w-3 opacity-85" />
        </button>

        <button
          type="button"
          onClick={toggleSfx}
          title={sfxEnabled ? "Mute 8-Bit SFX" : "Enable 8-Bit Chiptune SFX"}
          aria-label={
            sfxEnabled ? "Mute 8-Bit sound effects" : "Enable 8-Bit sound effects"
          }
          className={cn(
            "inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors cursor-pointer",
            sfxEnabled
              ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200 hover:bg-emerald-400/25"
              : "border-white/[0.1] bg-[#080c16]/70 text-slate-400 hover:border-white/25 hover:text-slate-200"
          )}
        >
          {sfxEnabled ? (
            <Volume2 className="h-3.5 w-3.5" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}

function NavbarGhostBubble({ mobileOpen }: { mobileOpen: boolean }) {
  const { powerState } = useGhostMeta();
  const { expr, comment } = useGhostFace();
  const ghostColor = EXPR_COLOR[expr];

  return (
    <div className="min-[1400px]:hidden pointer-events-none absolute top-full right-3 sm:right-6 mt-2.5 flex justify-end">
      <AnimatePresence mode="wait">
        {comment && powerState !== "off" && !mobileOpen && (
          <motion.div
            key={comment}
            initial={{ opacity: 0, y: -6, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{
              borderColor: `${ghostColor}66`,
              boxShadow: `0 6px 24px -6px ${ghostColor}33`,
            }}
            className="relative max-w-[232px] rounded-xl border bg-[#0b101b]/95 px-3 py-2 text-[11px] font-mono leading-snug text-slate-100 backdrop-blur-md"
          >
            <span
              style={{ color: ghostColor }}
              className="mr-1.5 font-bold uppercase tracking-wider text-[10px]"
            >
              8-BIT:
            </span>
            {comment}
            <span
              aria-hidden="true"
              style={{ borderColor: `${ghostColor}66` }}
              className="absolute -top-1.5 right-12 h-3 w-3 rotate-45 border-l border-t bg-[#0b101b]"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Navbar() {
  const [activeId, setActiveId] = useState<string>("projects");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isNavigatingRef = useRef(false);
  const navTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const desktopPctRef = useRef<HTMLSpanElement>(null);
  const mobilePctRef = useRef<HTMLSpanElement>(null);
  const lastPctRef = useRef(-1);

  const { scrollTo } = useSmoothScroll();
  const { scrollYProgress } = useScroll();
  const { inGame } = useGhostMeta();

  // Direct DOM ref update avoids React re-rendering the whole Navbar on scroll
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const nextPct = Math.round(Math.min(1, Math.max(0, latest)) * 100);
    if (nextPct === lastPctRef.current) return;
    lastPctRef.current = nextPct;
    const label = `${nextPct}%`;
    if (desktopPctRef.current) desktopPctRef.current.textContent = label;
    if (mobilePctRef.current) mobilePctRef.current.textContent = label;
  });

  useEffect(() => {
    let wasScrolled = false;

    const onScroll = () => {
      const nextScrolled = window.scrollY > 24;
      if (nextScrolled !== wasScrolled) {
        wasScrolled = nextScrolled;
        setScrolled(nextScrolled);
      }
      if (
        !isNavigatingRef.current &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 40
      ) {
        setActiveId("contact");
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    const initRaf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelAnimationFrame(initRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    // Track tallest visible pixel span inside active band so tall stacked mobile sections never miss thresholds
    const observer = new IntersectionObserver(
      (entries) => {
        if (isNavigatingRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              b.intersectionRect.height - a.intersectionRect.height
          );
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: 0,
      }
    );

    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    };
  }, []);

  // Close mobile/tablet drawer on Escape or outside tap
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (
    e: MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    e.preventDefault();
    e.stopPropagation();

    setMobileOpen(false);
    setHoveredId(null);
    if (id !== "top") {
      setActiveId(id);
    }
    isNavigatingRef.current = true;

    if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    navTimeoutRef.current = setTimeout(() => {
      isNavigatingRef.current = false;
    }, 1150);

    window.history.replaceState(null, "", id === "top" ? "#" : `#${id}`);
    scrollTo(id, () => {
      isNavigatingRef.current = false;
      if (navTimeoutRef.current) clearTimeout(navTimeoutRef.current);
    });
  };

  return (
    <motion.header
      ref={headerRef}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden={inGame}
      className={cn(
        "fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none",
        inGame && "hidden"
      )}
    >
      <div className="relative mx-auto max-w-6xl">
        <div
          className={cn(
            "relative rounded-2xl transition-colors duration-300 pointer-events-auto overflow-hidden",
            scrolled
              ? "border border-white/[0.18] bg-[#131a2d]/94 backdrop-blur-sm shadow-[0_14px_44px_rgba(0,0,0,0.62),inset_0_1px_0_rgba(255,255,255,0.14)]"
              : "border border-white/[0.12] bg-[#101628]/85 backdrop-blur-sm shadow-[0_8px_28px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.1)]"
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent"
          />

          <div className="flex items-center justify-between gap-2 px-3 sm:px-5 h-14">
            {/* Brand Logo */}
            <a
              href="#top"
              data-scroll-managed="true"
              onClick={(e) => handleNavClick(e, "top")}
              className="group flex min-w-0 items-center gap-2 text-sm font-mono text-slate-100 hover:text-cyan-300 transition-colors"
            >
              <motion.span
                whileHover={{ rotate: 12, scale: 1.06 }}
                transition={{ type: "spring", stiffness: 360, damping: 20 }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-cyan-400 group-hover:border-cyan-400/40 group-hover:bg-cyan-400/10 transition-colors"
              >
                <Terminal className="h-4 w-4" />
              </motion.span>
              <span className="hidden min-[440px]:inline max-w-[116px] xl:max-w-none truncate font-medium tracking-tight">
                ~/{portfolioData.profile.handle}
              </span>
            </a>

            {/* Desktop Nav */}
            <nav
              aria-label="Primary Navigation"
              onMouseLeave={() => setHoveredId(null)}
              className="hidden lg:flex shrink-0 items-center gap-1 rounded-full border border-white/[0.12] bg-[#080c16]/75 p-1"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                const isHovered = hoveredId === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    data-scroll-managed="true"
                    onMouseEnter={() => setHoveredId(item.id)}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={cn(
                      "relative px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors duration-200",
                      isActive
                        ? "text-slate-950 font-semibold"
                        : "text-slate-300 hover:text-white"
                    )}
                  >
                    {isHovered && !isActive && (
                      <motion.span
                        layoutId="nav-hover-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-full bg-white/[0.1]"
                      />
                    )}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{
                          type: "spring",
                          stiffness: 320,
                          damping: 28,
                          mass: 0.7,
                        }}
                        className="absolute inset-0 rounded-full bg-white shadow-[0_0_18px_rgba(255,255,255,0.32)]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                );
              })}
            </nav>

            {/* Desktop Right: Music + Ghost Dock/Switch + Scroll % */}
            <div className="hidden lg:flex shrink-0 items-center gap-2">
              <NavbarMusicControl />
              <NavbarGhostDock clipPrefix="nav-desktop" />
              <span className="hidden xl:inline-flex w-[54px] h-[30px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/[0.12] bg-[#080c16]/75 px-2 text-[11px] font-mono text-slate-300 tabular-nums">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                <span ref={desktopPctRef}>0%</span>
              </span>
            </div>

            {/* Mobile & Tablet Right: Music + Mini 8-Bit Dock + Scroll % + Menu */}
            <div className="flex lg:hidden shrink-0 items-center gap-1.5 sm:gap-2">
              <NavbarMusicControl compact />
              <NavbarGhostDock clipPrefix="nav-mobile" />
              <span className="hidden sm:inline-flex w-[48px] h-[30px] shrink-0 items-center justify-center gap-1 rounded-full border border-white/[0.12] bg-[#080c16]/75 px-2 text-[10px] font-mono text-slate-300 tabular-nums">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                <span ref={mobilePctRef}>0%</span>
              </span>
              <button
                type="button"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-100 hover:bg-white/[0.12] transition-colors cursor-pointer"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Menu Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="lg:hidden overflow-y-auto max-h-[calc(100dvh-5.5rem)] border-t border-white/[0.1] bg-[#0a0f1c]/95 rounded-b-2xl"
              >
                <nav className="flex flex-col p-3 gap-1">
                  {NAV_ITEMS.map((item, idx) => (
                    <motion.a
                      key={item.id}
                      href={`#${item.id}`}
                      data-scroll-managed="true"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03, duration: 0.18 }}
                      onClick={(e) => handleNavClick(e, item.id)}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                        activeId === item.id
                          ? "bg-cyan-400/15 text-cyan-200 border border-cyan-400/20"
                          : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="text-[10px] font-mono text-slate-500">
                          0{idx + 1}
                        </span>
                        {item.label}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                    </motion.a>
                  ))}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Compact Speech Bubble Popover for Navbar-Docked 8-Bit (< 1400px screens) */}
        <NavbarGhostBubble mobileOpen={mobileOpen} />
      </div>
    </motion.header>
  );
}
