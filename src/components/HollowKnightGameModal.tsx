"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Keyboard,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useHasPhysicalKeyboard } from "@/lib/useKeyboardDevice";
import {
  ARENA_CONFIG,
  BUZZSAWS,
  CHECKPOINTS,
  HINT_TABLETS,
  INITIAL_SEAL_WALL,
  INITIAL_WINGSMOULDS,
  PLATFORMS,
  RETRACTABLE_SPIKES,
  SHORTCUT_LEVER,
  SOUL_TOTEMS,
  THORNS,
  VIEW_H,
  VIEW_W,
  WORLD_H,
  WORLD_W,
  type Platform,
} from "@/data/pathOfPainLevel";

interface HollowKnightGameModalProps {
  open: boolean;
  onClose: () => void;
}

interface Kingsmould {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  attackTimer: number;
  telegraphTimer: number;
  hitFlash: number;
  dead: boolean;
}

interface BoomerangBlade {
  x: number;
  y: number;
  vx: number;
  r: number;
  life: number;
}

interface SoulSpell {
  x: number;
  y: number;
  vx: number;
  r: number;
  life: number;
  hitSet: Set<number>;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface Afterimage {
  x: number;
  y: number;
  facing: 1 | -1;
  alpha: number;
}

interface HudState {
  hp: number;
  maxHp: number;
  soul: number;
  section: string;
  deaths: number;
  status: "playing" | "won" | "dead";
  elapsedSec: number;
  paused: boolean;
}

export function HollowKnightGameModal({
  open,
  onClose,
}: HollowKnightGameModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const mutedRef = useRef(false);
  const resetFlagRef = useRef(0);

  // Pause overlay controlled by Esc
  const pausedRef = useRef(false);

  const [muted, setMuted] = useState(false);
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [hud, setHud] = useState<HudState>({
    hp: 5,
    maxHp: 5,
    soul: 99,
    section: "Sec I • Pale Gate",
    deaths: 0,
    status: "playing",
    elapsedSec: 0,
    paused: false,
  });

  const { setScrollPaused } = useSmoothScroll();
  const canPlayKeyboard = useHasPhysicalKeyboard();

  useEffect(() => {
    setScrollPaused(open);
    return () => setScrollPaused(false);
  }, [open, setScrollPaused]);

  const playTone = useCallback(
    (
      freqStart: number,
      freqEnd: number,
      dur: number,
      type: OscillatorType = "triangle",
      vol = 0.08
    ) => {
      if (mutedRef.current || typeof window === "undefined") return;
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new Ctx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(25, freqEnd),
          ctx.currentTime + dur
        );
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
      } catch {
        // Ignore audio restrictions silently
      }
    },
    []
  );

  const toggleMute = () => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
  };

  const toggleNativeFullscreen = useCallback(() => {
    const el = dialogRef.current;
    if (!el || typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setNativeFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (!open && typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  }, [open]);

  const triggerRestart = useCallback(() => {
    pausedRef.current = false;
    resetFlagRef.current += 1;
  }, []);

  const resumePlay = useCallback(() => {
    pausedRef.current = false;
    setHud((h) => ({
      ...h,
      paused: false,
    }));
  }, []);

  // Hollow Knight PC Default Key Bindings
  useEffect(() => {
    if (!open || !canPlayKeyboard) return;

    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (
        [
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
          " ",
        ].includes(k)
      ) {
        e.preventDefault();
      }

      if (e.repeat) return;

      // Esc -> Pause menu
      if (k === "escape") {
        pausedRef.current = !pausedRef.current;
        setHud((h) => ({ ...h, paused: pausedRef.current }));
        return;
      }

      if (k === "r") {
        triggerRestart();
        return;
      }

      keysRef.current[k] = true;
      keysRef.current[e.code] = true;
    };

    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = false;
      keysRef.current[e.code] = false;
    };

    const blur = () => {
      keysRef.current = {};
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      keysRef.current = {};
    };
  }, [canPlayKeyboard, open, triggerRestart]);

  // Main 60fps Path of Pain Simulation & Canvas Renderer
  useEffect(() => {
    if (!open || !canPlayKeyboard) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx =
      canvas.getContext("2d", { alpha: false, desynchronized: true }) ??
      canvas.getContext("2d");
    if (!ctx) return;

    const createFreshState = () => ({
      lastResetToken: resetFlagRef.current,
      status: "playing" as "playing" | "won" | "dead",
      elapsed: 0,
      deaths: 0,
      shakeTimer: 0,
      hitStopTimer: 0,
      bannerText: "PATH OF PAIN",
      bannerTimer: 2.6,
      cameraX: 0,
      cameraY: Math.max(0, CHECKPOINTS[0].y - 32 - VIEW_H * 0.52),
      lookHoldTimer: 0,
      lookShiftY: 0,
      checkpoint: {
        x: CHECKPOINTS[0].x,
        y: CHECKPOINTS[0].y - 32,
        sectionLabel: CHECKPOINTS[0].sectionLabel,
      },
      activeCheckpointId: 1,
      sealWall: { ...INITIAL_SEAL_WALL, broken: false },
      shortcutUnlocked: false,
      arenaState: "idle" as "idle" | "active" | "cleared",
      player: {
        x: CHECKPOINTS[0].x,
        y: CHECKPOINTS[0].y - 32,
        w: 20,
        h: 30,
        vx: 0,
        vy: 0,
        facing: 1 as 1 | -1,
        onGround: false,
        onWall: 0 as -1 | 0 | 1,
        wallJumpLock: 0,
        hasDoubleJump: true,
        airDashAvailable: true,
        coyoteTimer: 0,
        jumpBuffer: 0,
        jumpHeldPrev: false,
        dashTimer: 0,
        dashCooldown: 0,
        dashHeldPrev: false,
        // Attack (X) + Great Slash Nail Art hold
        attackHeldPrev: false,
        nailCharge: 0,
        nailReady: false,
        slashTimer: 0,
        slashCooldown: 0,
        slashDir: "side" as "side" | "up" | "down",
        slashPower: 1,
        slashRadius: 28,
        slashHitSet: new Set<number>(),
        // Focus / Spell Cast (A)
        focusHoldTimer: 0,
        focusHealProgress: 0,
        healedThisHold: false,
        aHeldPrev: false,
        diveTimer: 0,
        // Crystal Heart Super Dash (Hold S)
        crystalCharge: 0,
        superDashDir: 0 as -1 | 0 | 1,
        sHeldPrev: false,
        wingsFlashTimer: 0,
        invulnTimer: 0,
        hp: 5,
        maxHp: 5,
        soul: 99,
      },
      wingsmoulds: INITIAL_WINGSMOULDS.map((wm) => ({
        ...wm,
        x: wm.baseX,
        y: wm.baseY,
        hitFlash: 0,
      })),
      totemGlow: SOUL_TOTEMS.map(() => 0),
      kingsmoulds: ARENA_CONFIG.kingsmoulds.map((kmCfg, kIdx) => ({
        id: kmCfg.id,
        x: kmCfg.x,
        y: kmCfg.y,
        w: 32,
        h: 52,
        vx: 0,
        facing: -1 as 1 | -1,
        hp: 4,
        maxHp: 4,
        attackTimer: 1.0 + kIdx * 0.7,
        telegraphTimer: 0,
        hitFlash: 0,
        dead: false,
      })) as Kingsmould[],
      blades: [] as BoomerangBlade[],
      spells: [] as SoulSpell[],
      particles: [] as Particle[],
      afterimages: [] as Afterimage[],
      ambientMotes: Array.from({ length: 56 }, () => ({
        xNorm: Math.random(),
        y: Math.random() * VIEW_H,
        speed: 8 + Math.random() * 14,
        size: 1 + Math.random() * 1.8,
        alpha: 0.16 + Math.random() * 0.4,
      })),
    });

    let game = createFreshState();
    let prevTime = performance.now();
    let hudSyncAcc = 0;
    let rafId = 0;

    // Pre-allocated buffers & cached canvas layout dims
    const activeSaws = BUZZSAWS.map((s) => ({ ...s, x: s.cx, y: s.cy }));
    const solidObstacles: Platform[] = [];
    const gateLeft: Platform = { ...ARENA_CONFIG.leftGate };
    const gateRight: Platform = { ...ARENA_CONFIG.rightGate };
    const sealPlat: Platform = { x: 0, y: 0, w: 0, h: 0 };

    let cachedRectW = 900;
    let cachedRectH = 560;
    let dimsDirty = true;
    const syncCanvasDims = () => {
      const r = canvas.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        cachedRectW = r.width;
        cachedRectH = r.height;
        dimsDirty = true;
      }
    };
    syncCanvasDims();
    const resizeObs = new ResizeObserver(syncCanvasDims);
    resizeObs.observe(canvas);

    let cachedGradW = 0;
    let cachedGradH = 0;
    let cachedBgGrad: CanvasGradient | null = null;
    let cachedCrownGrad: CanvasGradient | null = null;
    let wasPausedRendered = false;

    // Pre-rendered offscreen buzzsaw sprites keyed by radius to avoid 24-vertex trig per frame
    const sawSpriteCache = new Map<
      number,
      { canvas: HTMLCanvasElement; half: number }
    >();
    const getSawSprite = (r: number) => {
      const cached = sawSpriteCache.get(r);
      if (cached) return cached;
      const pad = 4;
      const size = Math.ceil((r + pad) * 2 * 2);
      const off = document.createElement("canvas");
      off.width = size;
      off.height = size;
      const octx = off.getContext("2d");
      if (octx) {
        octx.scale(2, 2);
        const half = r + pad;
        octx.translate(half, half);
        const teeth = 12;
        octx.beginPath();
        for (let t = 0; t < teeth * 2; t += 1) {
          const ang = (t * Math.PI) / teeth;
          const rad = t % 2 === 0 ? r : r * 0.72;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (t === 0) octx.moveTo(px, py);
          else octx.lineTo(px, py);
        }
        octx.closePath();
        octx.fillStyle = "#e2e8f0";
        octx.fill();
        octx.strokeStyle = "#ffffff";
        octx.lineWidth = 1.5;
        octx.stroke();

        octx.beginPath();
        octx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
        octx.fillStyle = "#0f172a";
        octx.fill();
        octx.strokeStyle = "#94a3b8";
        octx.stroke();
      }
      const entry = { canvas: off, half: r + pad };
      sawSpriteCache.set(r, entry);
      return entry;
    };

    const spawnParticles = (
      x: number,
      y: number,
      count: number,
      color: string,
      speed = 160
    ) => {
      for (let i = 0; i < count; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        const mag = speed * (0.3 + Math.random() * 0.8);
        game.particles.push({
          x,
          y,
          vx: Math.cos(ang) * mag,
          vy: Math.sin(ang) * mag - 25,
          life: 0.25 + Math.random() * 0.3,
          maxLife: 0.55,
          size: 1.8 + Math.random() * 2.5,
          color,
        });
      }
      if (game.particles.length > 150) {
        game.particles.splice(0, game.particles.length - 150);
      }
    };

    const syncHud = (force = false) => {
      if (!force && hudSyncAcc < 0.2) return;
      hudSyncAcc = 0;
      const nextHp = Math.max(0, game.player.hp);
      const nextMaxHp = game.player.maxHp;
      const nextSoul = Math.round(game.player.soul);
      const nextSection = game.checkpoint.sectionLabel;
      const nextDeaths = game.deaths;
      const nextStatus = game.status;
      const nextElapsed = Math.round(game.elapsed);
      const nextPaused = pausedRef.current;

      setHud((prev) => {
        if (
          prev.hp === nextHp &&
          prev.maxHp === nextMaxHp &&
          prev.soul === nextSoul &&
          prev.section === nextSection &&
          prev.deaths === nextDeaths &&
          prev.status === nextStatus &&
          prev.elapsedSec === nextElapsed &&
          prev.paused === nextPaused
        ) {
          return prev;
        }
        return {
          hp: nextHp,
          maxHp: nextMaxHp,
          soul: nextSoul,
          section: nextSection,
          deaths: nextDeaths,
          status: nextStatus,
          elapsedSec: nextElapsed,
          paused: nextPaused,
        };
      });
    };

    const respawnAtCheckpoint = (isBossArenaHit = false) => {
      const p = game.player;
      game.deaths += 1;
      p.hp -= 1;
      p.superDashDir = 0;
      p.crystalCharge = 0;
      p.dashTimer = 0;
      p.diveTimer = 0;
      game.shakeTimer = 0.28;
      spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 18, "#f8fafc", 230);
      playTone(170, 58, 0.26, "sawtooth", 0.09);

      if (p.hp <= 0) {
        game.status = "dead";
        syncHud(true);
        return;
      }

      if (!isBossArenaHit) {
        p.x = game.checkpoint.x;
        p.y = game.checkpoint.y;
        p.vx = 0;
        p.vy = 0;
        p.hasDoubleJump = true;
        p.airDashAvailable = true;
      }
      p.invulnTimer = 1.25;
      syncHud(true);
    };

    const triggerPogoBounce = (sparkColor = "#ffffff") => {
      const p = game.player;
      p.vy = -435;
      p.dashTimer = 0;
      p.superDashDir = 0;
      p.hasDoubleJump = true;
      p.airDashAvailable = true;
      p.slashCooldown = Math.min(p.slashCooldown, 0.14);
      game.hitStopTimer = 0.045;
      spawnParticles(p.x + p.w / 2, p.y + p.h + 10, 11, sparkColor, 185);
      playTone(920, 480, 0.09, "triangle", 0.08);
    };

    const castSpell = (downHeld: boolean) => {
      const p = game.player;
      if (p.soul < 33) return;
      p.soul -= 33;
      if (downHeld && !p.onGround) {
        // Descending Dark slam!
        p.diveTimer = 0.52;
        p.dashTimer = 0;
        p.superDashDir = 0;
        p.invulnTimer = Math.max(p.invulnTimer, 0.6);
        p.vy = 620;
        p.vx = 0;
        spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 18, "#cbd5e1", 210);
        playTone(220, 75, 0.25, "sawtooth", 0.09);
      } else {
        // Vengeful Spirit projectile!
        game.spells.push({
          x: p.x + (p.facing === 1 ? p.w : 0),
          y: p.y + p.h / 2,
          vx: p.facing * 640,
          r: 14,
          life: 1.35,
          hitSet: new Set<number>(),
        });
        p.vx = -p.facing * 90;
        spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 14, "#ffffff", 180);
        playTone(540, 210, 0.18, "triangle", 0.085);
      }
      syncHud(true);
    };

    const fireNailSlash = (
      upHeld: boolean,
      downHeld: boolean,
      power: number,
      radius: number
    ) => {
      const p = game.player;
      p.slashTimer = power > 1 ? 0.22 : 0.18;
      p.slashCooldown = 0.26;
      p.slashPower = power;
      p.slashRadius = radius;
      p.slashHitSet = new Set<number>();
      if (!p.onGround && downHeld) {
        p.slashDir = "down";
      } else if (upHeld) {
        p.slashDir = "up";
      } else {
        p.slashDir = "side";
      }
      playTone(power > 1 ? 480 : 640, 200, power > 1 ? 0.14 : 0.09, "sawtooth", 0.06);
    };

    syncHud(true);

    const step = (now: number) => {
      const rawDt = Math.max(0, Math.min(0.033, (now - prevTime) / 1000));
      prevTime = now;

      let stateReset = false;
      if (resetFlagRef.current !== game.lastResetToken) {
        game = createFreshState();
        stateReset = true;
        wasPausedRendered = false;
        syncHud(true);
      }

      const modalBlocking = pausedRef.current;

      if (modalBlocking && wasPausedRendered && !dimsDirty && !stateReset) {
        rafId = requestAnimationFrame(step);
        return;
      }

      const dt =
        modalBlocking
          ? 0
          : game.hitStopTimer > 0
          ? ((game.hitStopTimer = Math.max(0, game.hitStopTimer - rawDt)),
            rawDt * 0.1)
          : rawDt;

      const keys = keysRef.current;
      const p = game.player;

      // Official Hollow Knight PC Controls (Physical Keyboard Only)
      const left = Boolean(keys["arrowleft"] || keys["ArrowLeft"]);
      const right = Boolean(keys["arrowright"] || keys["ArrowRight"]);
      const up = Boolean(keys["arrowup"] || keys["ArrowUp"]);
      const down = Boolean(keys["arrowdown"] || keys["ArrowDown"]);
      const jumpHeld = Boolean(keys["z"] || keys["KeyZ"]);
      const attackHeld = Boolean(keys["x"] || keys["KeyX"]);
      const aHeld = Boolean(keys["a"] || keys["KeyA"]);
      const dashHeld = Boolean(keys["c"] || keys["KeyC"]);
      const crystalHeld = Boolean(keys["s"] || keys["KeyS"]);

      if (game.status === "playing" && !modalBlocking) {
        game.elapsed += rawDt;
        game.bannerTimer = Math.max(0, game.bannerTimer - rawDt);
        game.shakeTimer = Math.max(0, game.shakeTimer - rawDt);

        p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
        p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
        p.dashCooldown = Math.max(0, p.dashCooldown - dt);
        p.slashCooldown = Math.max(0, p.slashCooldown - dt);
        p.invulnTimer = Math.max(0, p.invulnTimer - dt);
        p.wallJumpLock = Math.max(0, p.wallJumpLock - dt);
        p.wingsFlashTimer = Math.max(0, p.wingsFlashTimer - dt);

        const jumpJustPressed = jumpHeld && !p.jumpHeldPrev;
        if (jumpJustPressed) {
          p.jumpBuffer = 0.14;
        }
        p.jumpHeldPrev = jumpHeld;

        // Look Up / Down Camera Pan (hold ArrowUp / ArrowDown while still on ground)
        if (p.onGround && Math.abs(p.vx) < 15 && (up || down) && !attackHeld) {
          game.lookHoldTimer += rawDt;
          if (game.lookHoldTimer > 0.22) {
            game.lookShiftY = up ? -68 : 68;
          }
        } else {
          game.lookHoldTimer = 0;
          game.lookShiftY = 0;
        }

        // Focus (hold A to heal 1 heart at a time using 33 Soul; short tap A casts Spell)
        if (aHeld) {
          p.focusHoldTimer += dt;
          if (
            p.onGround &&
            p.soul >= 33 &&
            p.hp < p.maxHp &&
            p.diveTimer <= 0 &&
            p.superDashDir === 0 &&
            p.crystalCharge === 0
          ) {
            p.focusHealProgress += dt;
            p.vx *= Math.pow(0.01, dt);
            p.vy = 0;
            if (Math.random() < 0.45) {
              game.particles.push({
                x: p.x + p.w / 2 + (Math.random() - 0.5) * 40,
                y: p.y + p.h / 2 + (Math.random() - 0.5) * 30,
                vx: 0,
                vy: -34,
                life: 0.25,
                maxLife: 0.25,
                size: 2.2,
                color: "#f8fafc",
              });
            }
            if (p.focusHealProgress >= 0.58) {
              p.focusHealProgress = 0;
              p.healedThisHold = true;
              p.soul = Math.max(0, p.soul - 33);
              p.hp = Math.min(p.maxHp, p.hp + 1);
              spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 18, "#ffffff", 200);
              playTone(460, 920, 0.22, "sine", 0.09);
              syncHud(true);
            }
          } else {
            p.focusHealProgress = 0;
          }
        } else {
          if (
            p.aHeldPrev &&
            !p.healedThisHold &&
            p.focusHoldTimer > 0 &&
            p.focusHoldTimer < 0.22 &&
            p.diveTimer <= 0 &&
            p.superDashDir === 0
          ) {
            castSpell(down);
          }
          p.focusHoldTimer = 0;
          p.focusHealProgress = 0;
          p.healedThisHold = false;
        }
        p.aHeldPrev = aHeld;

        // Attack (X): Immediate tap slash + hold charge for Great Slash Nail Art!
        if (attackHeld && !p.attackHeldPrev && p.slashCooldown <= 0 && p.superDashDir === 0) {
          fireNailSlash(up, down, 1, 28);
        }
        if (attackHeld && p.superDashDir === 0) {
          p.nailCharge += dt;
          if (p.nailCharge >= 0.65 && !p.nailReady) {
            p.nailReady = true;
            spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 10, "#fde047", 120);
            playTone(760, 980, 0.08, "sine", 0.05);
          }
        } else {
          if (p.attackHeldPrev && p.nailReady) {
            fireNailSlash(up, down, 2, 46);
          }
          p.nailCharge = 0;
          p.nailReady = false;
        }
        p.attackHeldPrev = attackHeld;

        // Crystal Heart / Super Dash (Hold S on ground or wall; dashes horizontally until cancelled)
        let cancelledSuperDash = false;
        if (p.superDashDir !== 0) {
          const dashJustCancelledByC = dashHeld && !p.dashHeldPrev;
          const crystalCancelPressed = crystalHeld && !p.sHeldPrev;
          const attackCancelPressed = attackHeld && !p.attackHeldPrev;
          if (
            jumpJustPressed ||
            crystalCancelPressed ||
            dashJustCancelledByC ||
            attackCancelPressed
          ) {
            p.superDashDir = 0;
            p.vx *= 0.35;
            if (jumpJustPressed) {
              p.jumpBuffer = 0;
              p.vy = -65;
            }
            p.hasDoubleJump = true;
            p.airDashAvailable = true;
            cancelledSuperDash = true;
            spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 12, "#f472b6", 160);
            playTone(520, 220, 0.12, "triangle", 0.06);
          }
        } else if (
          crystalHeld &&
          (p.onGround || p.onWall !== 0) &&
          p.dashTimer <= 0 &&
          p.diveTimer <= 0
        ) {
          if (p.onGround && (left || right)) {
            p.facing = right ? 1 : -1;
          }
          p.crystalCharge += dt;
          p.vx *= 0.65;
          p.vy = 0;
          if (Math.random() < 0.5) {
            game.particles.push({
              x: p.x + p.w / 2 + (Math.random() - 0.5) * 34,
              y: p.y + p.h / 2 + (Math.random() - 0.5) * 30,
              vx: 0,
              vy: 0,
              life: 0.2,
              maxLife: 0.2,
              size: 2.4,
              color: "#f472b6",
            });
          }
          if (p.crystalCharge >= 0.38) {
            const launchDir = p.onWall !== 0 ? (-p.onWall as 1 | -1) : p.facing;
            p.facing = launchDir;
            p.superDashDir = launchDir;
            p.crystalCharge = 0;
            p.onWall = 0;
            p.onGround = false;
            spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 20, "#f472b6", 240);
            playTone(320, 820, 0.24, "sawtooth", 0.07);
          }
        } else {
          p.crystalCharge = 0;
        }
        p.sHeldPrev = crystalHeld;

        // Mothwing Cloak Dash (C)
        if (
          dashHeld &&
          !p.dashHeldPrev &&
          !cancelledSuperDash &&
          p.dashCooldown <= 0 &&
          p.dashTimer <= 0 &&
          p.diveTimer <= 0 &&
          p.superDashDir === 0 &&
          (p.onGround || p.onWall !== 0 || p.airDashAvailable)
        ) {
          if (p.onWall !== 0 && !p.onGround) {
            p.facing = (-p.onWall) as 1 | -1;
            p.onWall = 0;
          }
          if (!p.onGround) {
            p.airDashAvailable = false;
          }
          p.dashTimer = 0.175;
          p.dashCooldown = 0.36;
          p.vy = 0;
          p.vx = p.facing * 560;
          spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 10, "#e2e8f0", 145);
          playTone(340, 120, 0.13, "triangle", 0.07);
        }
        p.dashHeldPrev = dashHeld;

        // Movement & Authentic Hollow Knight Breather Physics
        if (p.superDashDir !== 0) {
          p.vx = p.superDashDir * 700;
          p.vy = 0;
          if (Math.random() < 0.75) {
            game.afterimages.push({
              x: p.x,
              y: p.y,
              facing: p.facing,
              alpha: 0.72,
            });
          }
        } else if (p.diveTimer > 0) {
          p.diveTimer -= dt;
          p.vx *= 0.85;
          p.vy = 620;
          if (Math.random() < 0.7) {
            game.afterimages.push({
              x: p.x,
              y: p.y,
              facing: p.facing,
              alpha: 0.7,
            });
          }
        } else if (p.dashTimer > 0) {
          p.dashTimer -= dt;
          p.vy = 0;
          if (Math.random() < 0.8) {
            game.afterimages.push({
              x: p.x,
              y: p.y,
              facing: p.facing,
              alpha: 0.65,
            });
          }
        } else if (p.focusHealProgress === 0 && p.crystalCharge === 0) {
          const moveDir =
            p.wallJumpLock > 0 ? 0 : (right ? 1 : 0) - (left ? 1 : 0);
          if (moveDir !== 0) {
            p.facing = moveDir as 1 | -1;
            p.vx += moveDir * 2200 * dt;
            const maxSpeed = 248;
            if (Math.abs(p.vx) > maxSpeed) {
              p.vx = Math.sign(p.vx) * maxSpeed;
            }
          } else if (p.wallJumpLock <= 0) {
            p.vx *= Math.pow(0.0003, dt);
            if (Math.abs(p.vx) < 8) p.vx = 0;
          }

          // Jump Execution: Coyote / Mantis Claw Wall-Jump / Monarch Wings Double Jump
          if (p.jumpBuffer > 0) {
            if (p.coyoteTimer > 0) {
              p.vy = -432;
              p.onGround = false;
              p.coyoteTimer = 0;
              p.jumpBuffer = 0;
              spawnParticles(p.x + p.w / 2, p.y + p.h, 6, "#cbd5e1", 90);
              playTone(230, 440, 0.1, "sine", 0.06);
            } else if (p.onWall !== 0) {
              p.vx = -p.onWall * 265;
              p.vy = -430;
              p.facing = (-p.onWall) as 1 | -1;
              p.onWall = 0;
              p.wallJumpLock = 0.11;
              p.jumpBuffer = 0;
              p.hasDoubleJump = true;
              p.airDashAvailable = true;
              spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 8, "#f8fafc", 115);
              playTone(280, 520, 0.11, "triangle", 0.06);
            } else if (p.hasDoubleJump) {
              p.hasDoubleJump = false;
              p.vy = -415;
              p.jumpBuffer = 0;
              p.wingsFlashTimer = 0.34;
              spawnParticles(p.x + p.w / 2, p.y + p.h, 12, "#f8fafc", 145);
              playTone(320, 620, 0.15, "sine", 0.07);
            }
          }

          // Soft Variable Jump Control
          if (!jumpHeld && p.vy < -150) {
            p.vy *= Math.pow(0.08, dt);
          }

          // Real Hollow Knight Apex Hang-Time: gentler gravity near peak (|vy| < 95)
          const nearApex = !p.onGround && Math.abs(p.vy) < 95;
          const grav = nearApex ? 940 * 0.56 : 940;
          p.vy = Math.min(470, p.vy + grav * dt);

          // Mantis Claw Wall-Slide
          if (p.onWall !== 0 && p.vy > 78) {
            p.vy = 78;
            if (Math.random() < 0.35) {
              game.particles.push({
                x: p.onWall > 0 ? p.x + p.w : p.x,
                y: p.y + 8 + Math.random() * 14,
                vx: -p.onWall * 20,
                vy: -18,
                life: 0.2,
                maxLife: 0.2,
                size: 1.8,
                color: "#cbd5e1",
              });
            }
          }
        }

        // Reuse solidObstacles buffer cleanly without per-frame allocations
        solidObstacles.length = 0;
        for (let i = 0; i < PLATFORMS.length; i += 1) {
          solidObstacles.push(PLATFORMS[i]);
        }
        if (game.shortcutUnlocked) {
          solidObstacles.push(SHORTCUT_LEVER.bridge);
        }
        if (!game.sealWall.broken) {
          sealPlat.x = game.sealWall.x;
          sealPlat.y = game.sealWall.y;
          sealPlat.w = game.sealWall.w;
          sealPlat.h = game.sealWall.h;
          solidObstacles.push(sealPlat);
        }
        if (game.arenaState === "active") {
          solidObstacles.push(gateLeft);
          solidObstacles.push(gateRight);
        }

        // Integrate X & Wall Cling
        p.x += p.vx * dt;
        if (p.x <= 8 || p.x >= WORLD_W - p.w - 8) {
          p.x = Math.max(8, Math.min(WORLD_W - p.w - 8, p.x));
          if (p.superDashDir !== 0) {
            p.superDashDir = 0;
            p.vx = 0;
            game.shakeTimer = 0.14;
            spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 12, "#f472b6", 160);
          }
        }
        let touchedWall: -1 | 0 | 1 = 0;
        for (const plat of solidObstacles) {
          if (
            p.x < plat.x + plat.w &&
            p.x + p.w > plat.x &&
            p.y + 1 < plat.y + plat.h &&
            p.y + p.h - 1 > plat.y
          ) {
            if (p.vx > 0) {
              p.x = plat.x - p.w;
              if (plat.wallClimbable && !p.onGround && p.vy >= -40) {
                touchedWall = 1;
              }
            } else if (p.vx < 0) {
              p.x = plat.x + plat.w;
              if (plat.wallClimbable && !p.onGround && p.vy >= -40) {
                touchedWall = -1;
              }
            }
            if (p.superDashDir !== 0) {
              p.superDashDir = 0;
              game.shakeTimer = 0.14;
              spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 12, "#f472b6", 160);
            }
            p.vx = 0;
          }
        }

        if (touchedWall === 0 && !p.onGround && p.wallJumpLock <= 0) {
          for (const plat of solidObstacles) {
            if (!plat.wallClimbable) continue;
            if (p.y + p.h > plat.y + 4 && p.y < plat.y + plat.h - 4) {
              if (
                (right || (p.crystalCharge > 0 && crystalHeld)) &&
                Math.abs(p.x + p.w - plat.x) <= 3
              ) {
                touchedWall = 1;
              } else if (
                (left || (p.crystalCharge > 0 && crystalHeld)) &&
                Math.abs(p.x - (plat.x + plat.w)) <= 3
              ) {
                touchedWall = -1;
              }
            }
          }
        }
        p.onWall = touchedWall;
        if (p.onWall !== 0) {
          p.hasDoubleJump = true;
          p.airDashAvailable = true;
        }

        // Integrate Y & Ground Landing
        p.y += p.vy * dt;
        const wasOnGround = p.onGround;
        p.onGround = false;
        for (const plat of solidObstacles) {
          if (
            p.x < plat.x + plat.w &&
            p.x + p.w > plat.x &&
            p.y < plat.y + plat.h &&
            p.y + p.h > plat.y
          ) {
            if (p.vy > 0) {
              p.y = plat.y - p.h;
              if (!wasOnGround && p.vy > 200) {
                spawnParticles(p.x + p.w / 2, p.y + p.h, 6, "#cbd5e1", 90);
              }
              if (p.diveTimer > 0) {
                p.diveTimer = 0;
                game.shakeTimer = 0.25;
                spawnParticles(p.x + p.w / 2, p.y + p.h, 24, "#f8fafc", 260);
                playTone(140, 48, 0.24, "sawtooth", 0.1);
                if (game.arenaState === "active") {
                  for (const km of game.kingsmoulds) {
                    if (km.dead) continue;
                    const d = Math.hypot(
                      km.x + km.w / 2 - (p.x + p.w / 2),
                      km.y + km.h / 2 - (p.y + p.h / 2)
                    );
                    if (d < 140) {
                      km.hp -= 3;
                      km.hitFlash = 0.22;
                      km.vx = Math.sign(km.x - p.x || 1) * 180;
                      if (km.hp <= 0) {
                        km.dead = true;
                        spawnParticles(
                          km.x + km.w / 2,
                          km.y + km.h / 2,
                          24,
                          "#ffffff",
                          260
                        );
                      }
                    }
                  }
                }
              }
              p.vy = 0;
              p.onGround = true;
              p.onWall = 0;
              p.hasDoubleJump = true;
              p.airDashAvailable = true;
              p.coyoteTimer = 0.12;
            } else if (p.vy < 0) {
              p.y = plat.y + plat.h;
              p.vy = 0;
            }
          }
        }

        // Preserve flush grounded state when vy === 0 (essential for Crystal Charge & Focus Heal)
        if (!p.onGround && p.vy >= 0 && p.superDashDir === 0) {
          for (const plat of solidObstacles) {
            if (
              p.x < plat.x + plat.w &&
              p.x + p.w > plat.x &&
              Math.abs(p.y + p.h - plat.y) <= 1.5
            ) {
              p.y = plat.y - p.h;
              p.vy = 0;
              p.onGround = true;
              p.onWall = 0;
              p.hasDoubleJump = true;
              p.airDashAvailable = true;
              p.coyoteTimer = 0.12;
              break;
            }
          }
        }

        // Update Buzzsaw positions in place
        for (let i = 0; i < activeSaws.length; i += 1) {
          const saw = activeSaws[i];
          let sx = saw.cx;
          let sy = saw.cy;
          if (saw.x1 !== undefined && saw.x2 !== undefined) {
            const t =
              (Math.sin(game.elapsed * (saw.speed ?? 1.4) + (saw.phase ?? 0)) +
                1) /
              2;
            sx = saw.x1 + (saw.x2 - saw.x1) * t;
          }
          if (saw.y1 !== undefined && saw.y2 !== undefined) {
            const t =
              (Math.sin(game.elapsed * (saw.speed ?? 1.4) + (saw.phase ?? 0)) +
                1) /
              2;
            sy = saw.y1 + (saw.y2 - saw.y1) * t;
          }
          saw.x = sx;
          saw.y = sy;
        }

        for (const wm of game.wingsmoulds) {
          wm.y = wm.baseY + Math.sin(game.elapsed * 2.1 + wm.phase) * 7;
          wm.hitFlash = Math.max(0, wm.hitFlash - dt);
        }

        // Checkpoints
        for (const cp of CHECKPOINTS) {
          if (
            cp.id > game.activeCheckpointId &&
            Math.abs(p.x + p.w / 2 - cp.x) < 42 &&
            Math.abs(p.y + p.h - cp.y) < 48
          ) {
            game.activeCheckpointId = cp.id;
            game.checkpoint = {
              x: cp.x - 10,
              y: cp.y - 32,
              sectionLabel: cp.sectionLabel,
            };
            game.bannerText = cp.sectionLabel.toUpperCase();
            game.bannerTimer = 2.0;
            spawnParticles(cp.x, cp.y - 24, 16, "#ffffff", 160);
            playTone(520, 780, 0.18, "sine", 0.08);
            syncHud(true);
          }
        }

        // Trigger Kingsmould Boss Pit
        if (
          game.arenaState === "idle" &&
          p.x > ARENA_CONFIG.triggerX &&
          p.y > ARENA_CONFIG.triggerY
        ) {
          game.arenaState = "active";
          game.checkpoint = {
            x: CHECKPOINTS[3].x - 10,
            y: CHECKPOINTS[3].y - 32,
            sectionLabel: "Finale • 2 Kingsmoulds",
          };
          game.bannerText = "KINGSMOULD GUARDIANS";
          game.bannerTimer = 2.4;
          game.shakeTimer = 0.25;
          playTone(130, 65, 0.35, "sawtooth", 0.09);
          syncHud(true);
        }

        if (
          game.arenaState === "active" &&
          game.kingsmoulds.every((k) => k.dead)
        ) {
          game.arenaState = "cleared";
          game.blades = [];
          game.bannerText = "SEAL OF BINDING UNLOCKED";
          game.bannerTimer = 2.4;
          spawnParticles(ARENA_CONFIG.rightGate.x, ARENA_CONFIG.shrineFloorY - 90, 28, "#ffffff", 240);
          playTone(440, 880, 0.3, "triangle", 0.09);
        }

        // Directional Nail Slash & Pogo Hitbox
        if (p.slashTimer > 0) {
          p.slashTimer -= dt;
          let sx = p.x;
          let sy = p.y;
          const sw = p.slashPower > 1 ? 66 : 46;
          let sh = p.slashPower > 1 ? 46 : 36;

          if (p.slashDir === "down") {
            sx = p.x - (sw - p.w) / 2;
            sy = p.y + p.h - 4;
            sh = 42;
          } else if (p.slashDir === "up") {
            sx = p.x - (sw - p.w) / 2;
            sy = p.y - sh + 4;
          } else if (p.facing === 1) {
            sx = p.x + p.w - 4;
            sy = p.y - 4;
          } else {
            sx = p.x - sw + 4;
            sy = p.y - 4;
          }

          if (
            !game.sealWall.broken &&
            !p.slashHitSet.has(9999) &&
            sx < game.sealWall.x + game.sealWall.w &&
            sx + sw > game.sealWall.x &&
            sy < game.sealWall.y + game.sealWall.h &&
            sy + sh > game.sealWall.y
          ) {
            p.slashHitSet.add(9999);
            game.sealWall.hp -= p.slashPower;
            game.shakeTimer = 0.14;
            spawnParticles(game.sealWall.x + 11, game.sealWall.y + 65, 14, "#f8fafc", 180);
            playTone(300, 120, 0.12, "triangle", 0.08);
            if (game.sealWall.hp <= 0) {
              game.sealWall.broken = true;
              spawnParticles(game.sealWall.x + 11, game.sealWall.y + 65, 28, "#ffffff", 260);
              playTone(180, 60, 0.28, "sawtooth", 0.09);
            }
          }

          if (
            !game.shortcutUnlocked &&
            !p.slashHitSet.has(8888) &&
            sx < SHORTCUT_LEVER.x + 18 &&
            sx + sw > SHORTCUT_LEVER.x - 18 &&
            sy < SHORTCUT_LEVER.y &&
            sy + sh > SHORTCUT_LEVER.y - 38
          ) {
            p.slashHitSet.add(8888);
            game.shortcutUnlocked = true;
            game.bannerText = "SHORTCUT BRIDGE RAISED";
            game.bannerTimer = 2.2;
            game.shakeTimer = 0.16;
            spawnParticles(SHORTCUT_LEVER.x, SHORTCUT_LEVER.y - 18, 22, "#22d3ee", 200);
            playTone(420, 840, 0.22, "triangle", 0.08);
          }

          SOUL_TOTEMS.forEach((totem, tIdx) => {
            const tx = totem.x - 14;
            const ty = totem.y - 48;
            if (
              !p.slashHitSet.has(5000 + totem.id) &&
              sx < tx + 28 &&
              sx + sw > tx &&
              sy < ty + 48 &&
              sy + sh > ty
            ) {
              p.slashHitSet.add(5000 + totem.id);
              p.soul = Math.min(99, p.soul + 33);
              game.totemGlow[tIdx] = 0.35;
              spawnParticles(totem.x, totem.y - 30, 12, "#ffffff", 145);
              playTone(620, 880, 0.12, "sine", 0.07);
              syncHud(true);
            }
          });

          if (p.slashDir === "down") {
            for (const saw of activeSaws) {
              if (p.slashHitSet.has(saw.id)) continue;
              const nearX = Math.max(sx, Math.min(saw.x, sx + sw));
              const nearY = Math.max(sy, Math.min(saw.y, sy + sh));
              if (Math.hypot(saw.x - nearX, saw.y - nearY) <= saw.r + 5) {
                p.slashHitSet.add(saw.id);
                triggerPogoBounce("#ffffff");
                break;
              }
            }

            for (let sIdx = 0; sIdx < RETRACTABLE_SPIKES.length; sIdx += 1) {
              const rs = RETRACTABLE_SPIKES[sIdx];
              const cyc = (game.elapsed + rs.phaseOffset) % rs.period;
              if (cyc >= rs.period * 0.52 && !p.slashHitSet.has(7000 + sIdx)) {
                if (sx < rs.x + rs.w && sx + sw > rs.x && sy < rs.y + rs.h && sy + sh > rs.y) {
                  p.slashHitSet.add(7000 + sIdx);
                  triggerPogoBounce("#e2e8f0");
                  break;
                }
              }
            }
          }

          for (const wm of game.wingsmoulds) {
            if (p.slashHitSet.has(wm.id)) continue;
            const nearX = Math.max(sx, Math.min(wm.x, sx + sw));
            const nearY = Math.max(sy, Math.min(wm.y, sy + sh));
            if (Math.hypot(wm.x - nearX, wm.y - nearY) <= wm.r + 6) {
              p.slashHitSet.add(wm.id);
              wm.hitFlash = 0.2;
              if (p.slashDir === "down") {
                triggerPogoBounce("#bae6fd");
              } else {
                playTone(760, 420, 0.08, "triangle", 0.06);
              }
            }
          }

          if (game.arenaState === "active") {
            for (const km of game.kingsmoulds) {
              if (km.dead || p.slashHitSet.has(km.id)) continue;
              if (sx < km.x + km.w && sx + sw > km.x && sy < km.y + km.h && sy + sh > km.y) {
                p.slashHitSet.add(km.id);
                km.hp -= p.slashPower;
                km.hitFlash = 0.2;
                km.vx = p.facing * 150;
                p.soul = Math.min(99, p.soul + 11);
                spawnParticles(km.x + km.w / 2, km.y + km.h / 2, 12, "#ffffff", 180);
                if (p.slashDir === "down") {
                  triggerPogoBounce("#ffffff");
                } else {
                  game.hitStopTimer = 0.03;
                  playTone(360, 140, 0.1, "sawtooth", 0.07);
                }
                if (km.hp <= 0) {
                  km.dead = true;
                  spawnParticles(km.x + km.w / 2, km.y + km.h / 2, 26, "#f8fafc", 250);
                }
                syncHud(true);
              }
            }
          }
        }

        // Vengeful Spirit Projectiles Update (in-place compaction)
        let spellWrite = 0;
        for (let i = 0; i < game.spells.length; i += 1) {
          const sp = game.spells[i];
          sp.life -= dt;
          sp.x += sp.vx * dt;
          if (game.arenaState === "active") {
            for (const km of game.kingsmoulds) {
              if (km.dead || sp.hitSet.has(km.id)) continue;
              if (
                sp.x + sp.r > km.x &&
                sp.x - sp.r < km.x + km.w &&
                sp.y + sp.r > km.y &&
                sp.y - sp.r < km.y + km.h
              ) {
                sp.hitSet.add(km.id);
                km.hp -= 2;
                km.hitFlash = 0.22;
                km.vx = Math.sign(sp.vx) * 190;
                spawnParticles(km.x + km.w / 2, km.y + km.h / 2, 16, "#ffffff", 200);
                if (km.hp <= 0) km.dead = true;
                syncHud(true);
              }
            }
          }
          if (sp.life > 0 && sp.x > 0 && sp.x < WORLD_W) {
            game.spells[spellWrite++] = sp;
          }
        }
        game.spells.length = spellWrite;

        for (let i = 0; i < game.totemGlow.length; i += 1) {
          game.totemGlow[i] = Math.max(0, game.totemGlow[i] - dt);
        }

        // Hazard Checks
        if (p.invulnTimer <= 0 && p.diveTimer <= 0) {
          let hitHazard = false;

          for (const saw of activeSaws) {
            const nearX = Math.max(p.x + 2, Math.min(saw.x, p.x + p.w - 2));
            const nearY = Math.max(p.y + 3, Math.min(saw.y, p.y + p.h - 2));
            if (Math.hypot(saw.x - nearX, saw.y - nearY) < saw.r - 4) {
              hitHazard = true;
              break;
            }
          }

          if (!hitHazard) {
            for (const th of THORNS) {
              if (
                p.x + 3 < th.x + th.w &&
                p.x + p.w - 3 > th.x &&
                p.y + 4 < th.y + th.h &&
                p.y + p.h > th.y + 4
              ) {
                hitHazard = true;
                break;
              }
            }
          }

          if (!hitHazard) {
            for (const rs of RETRACTABLE_SPIKES) {
              const cyc = (game.elapsed + rs.phaseOffset) % rs.period;
              if (
                cyc >= rs.period * 0.56 &&
                p.x + 2 < rs.x + rs.w &&
                p.x + p.w - 2 > rs.x &&
                p.y + p.h > rs.y + 3 &&
                p.y < rs.y + rs.h
              ) {
                hitHazard = true;
                break;
              }
            }
          }

          if (!hitHazard) {
            for (const wm of game.wingsmoulds) {
              const nearX = Math.max(p.x + 3, Math.min(wm.x, p.x + p.w - 3));
              const nearY = Math.max(p.y + 4, Math.min(wm.y, p.y + p.h - 3));
              if (Math.hypot(wm.x - nearX, wm.y - nearY) < wm.r - 4) {
                hitHazard = true;
                break;
              }
            }
          }

          if (hitHazard || p.y > WORLD_H + 30) {
            respawnAtCheckpoint(false);
          }
        }

        // Kingsmould Boss Pit AI
        if (game.arenaState === "active") {
          for (const km of game.kingsmoulds) {
            if (km.dead) continue;
            km.hitFlash = Math.max(0, km.hitFlash - dt);
            const distToP = p.x + p.w / 2 - (km.x + km.w / 2);
            km.facing = distToP >= 0 ? 1 : -1;

            km.x += km.vx * dt;
            km.vx *= Math.pow(0.01, dt);
            km.x = Math.max(ARENA_CONFIG.minX, Math.min(ARENA_CONFIG.maxX, km.x));

            km.attackTimer -= dt;
            if (km.telegraphTimer > 0) {
              km.telegraphTimer -= dt;
              if (km.telegraphTimer <= 0) {
                if (Math.abs(distToP) < 110) {
                  km.vx = km.facing * 300;
                  playTone(190, 90, 0.14, "sawtooth", 0.06);
                } else {
                  game.blades.push({
                    x: km.x + km.w / 2,
                    y: km.y + 22,
                    vx: km.facing * 260,
                    r: 10,
                    life: 1.9,
                  });
                  playTone(460, 260, 0.12, "triangle", 0.06);
                }
                km.attackTimer = 1.7 + Math.random() * 0.55;
              }
            } else if (km.attackTimer <= 0) {
              km.telegraphTimer = 0.45;
            } else if (Math.abs(distToP) > 85) {
              km.x += km.facing * 70 * dt;
            }

            if (
              p.invulnTimer <= 0 &&
              p.x + 2 < km.x + km.w &&
              p.x + p.w - 2 > km.x &&
              p.y + 2 < km.y + km.h &&
              p.y + p.h > km.y + 2
            ) {
              p.vx = Math.sign(p.x - km.x || 1) * 260;
              p.vy = -240;
              respawnAtCheckpoint(true);
            }
          }
        }

        let bladeWrite = 0;
        for (let i = 0; i < game.blades.length; i += 1) {
          const b = game.blades[i];
          b.life -= dt;
          b.x += b.vx * dt;
          if (b.life < 0.95) {
            b.vx *= Math.pow(0.03, dt);
          }
          if (
            p.invulnTimer <= 0 &&
            Math.hypot(b.x - (p.x + p.w / 2), b.y - (p.y + p.h / 2)) < b.r + 10
          ) {
            respawnAtCheckpoint(true);
            continue;
          }
          if (b.life > 0 && b.x > ARENA_CONFIG.leftGate.x && b.x < ARENA_CONFIG.rightGate.x) {
            game.blades[bladeWrite++] = b;
          }
        }
        game.blades.length = bladeWrite;

        // Victory Check
        if (
          game.arenaState === "cleared" &&
          Math.abs(p.x + p.w / 2 - ARENA_CONFIG.shrineX) < 42 &&
          p.y + p.h >= ARENA_CONFIG.shrineFloorY - 60
        ) {
          game.status = "won";
          spawnParticles(ARENA_CONFIG.shrineX, ARENA_CONFIG.shrineFloorY - 45, 36, "#ffffff", 260);
          playTone(523, 1046, 0.4, "triangle", 0.1);
          syncHud(true);
        }

        // Dynamic Fullscreen Camera Metrics + Vertical & Horizontal Tracking
        const viewW =
          cachedRectH > 0
            ? Math.max(460, Math.round((cachedRectW / cachedRectH) * VIEW_H))
            : VIEW_W;
        const viewH = VIEW_H;

        const targetCamX = Math.max(
          0,
          Math.min(WORLD_W - viewW, p.x + p.w / 2 - viewW * 0.38)
        );
        const targetCamY = Math.max(
          0,
          Math.min(
            WORLD_H - viewH,
            p.y + p.h / 2 - viewH * 0.52 + game.lookShiftY
          )
        );
        const camAlphaX = 1 - Math.exp(-10.5 * rawDt);
        const camAlphaY = 1 - Math.exp(-9 * rawDt);
        game.cameraX += (targetCamX - game.cameraX) * camAlphaX;
        game.cameraY += (targetCamY - game.cameraY) * camAlphaY;

        hudSyncAcc += rawDt;
        syncHud(false);

        (game as unknown as { _viewW: number })._viewW = viewW;
        (game as unknown as { _viewH: number })._viewH = viewH;
      }

      const activeViewW =
        (game as unknown as { _viewW?: number })._viewW ?? VIEW_W;
      const activeViewH =
        (game as unknown as { _viewH?: number })._viewH ?? VIEW_H;

      // Particles & Motes (zero-GC in-place compaction)
      if (!modalBlocking) {
        let pWrite = 0;
        for (let i = 0; i < game.particles.length; i += 1) {
          const pt = game.particles[i];
          pt.life -= rawDt;
          if (pt.life <= 0) continue;
          pt.x += pt.vx * rawDt;
          pt.y += pt.vy * rawDt;
          pt.vy += 320 * rawDt;
          game.particles[pWrite++] = pt;
        }
        game.particles.length = pWrite;

        let aWrite = 0;
        for (let i = 0; i < game.afterimages.length; i += 1) {
          const a = game.afterimages[i];
          a.alpha -= rawDt * 3.8;
          if (a.alpha > 0) {
            game.afterimages[aWrite++] = a;
          }
        }
        game.afterimages.length = aWrite;

        for (const m of game.ambientMotes) {
          m.y -= m.speed * rawDt;
          if (m.y < -10) {
            m.y = activeViewH + 10;
            m.xNorm = Math.random();
          }
        }
      }

      // ==================== RENDER WHITE PALACE ====================
      dimsDirty = false;
      wasPausedRendered = modalBlocking;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const cssW = Math.max(1, Math.round(cachedRectW));
      const cssH = Math.max(1, Math.round(cachedRectH));
      const targetPxW = Math.round(cssW * dpr);
      const targetPxH = Math.round(cssH * dpr);
      if (canvas.width !== targetPxW || canvas.height !== targetPxH) {
        canvas.width = targetPxW;
        canvas.height = targetPxH;
      }

      if (
        !cachedBgGrad ||
        !cachedCrownGrad ||
        cachedGradW !== activeViewW ||
        cachedGradH !== activeViewH
      ) {
        cachedGradW = activeViewW;
        cachedGradH = activeViewH;
        const bgGrad = ctx.createLinearGradient(0, 0, 0, activeViewH);
        bgGrad.addColorStop(0, "#141c2f");
        bgGrad.addColorStop(0.45, "#0b101d");
        bgGrad.addColorStop(1, "#05070e");
        cachedBgGrad = bgGrad;

        const crownGlow = ctx.createRadialGradient(
          activeViewW * 0.5,
          -40,
          20,
          activeViewW * 0.5,
          140,
          Math.max(480, activeViewW * 0.65)
        );
        crownGlow.addColorStop(0, "rgba(241, 245, 249, 0.14)");
        crownGlow.addColorStop(1, "transparent");
        cachedCrownGrad = crownGlow;
      }

      ctx.save();
      ctx.scale(targetPxW / activeViewW, targetPxH / activeViewH);

      ctx.fillStyle = cachedBgGrad;
      ctx.fillRect(0, 0, activeViewW, activeViewH);
      ctx.fillStyle = cachedCrownGrad;
      ctx.fillRect(0, 0, activeViewW, activeViewH);

      ctx.fillStyle = "#f1f5f9";
      for (const m of game.ambientMotes) {
        ctx.globalAlpha = m.alpha;
        ctx.fillRect(m.xNorm * activeViewW, m.y, m.size, m.size);
      }
      ctx.globalAlpha = 1;

      ctx.strokeStyle = "rgba(226, 232, 240, 0.08)";
      ctx.lineWidth = 2;
      const archCount = Math.ceil(activeViewW / 200) + 4;
      const span = archCount * 220;
      ctx.beginPath();
      for (let i = 0; i < archCount; i += 1) {
        const archX =
          ((((i * 220 - game.cameraX * 0.3) % span) + span) % span) - 180;
        ctx.rect(archX, 30, 140, activeViewH - 30);
        ctx.moveTo(archX + 18, 95);
        ctx.arc(archX + 70, 95, 52, Math.PI, 0);
      }
      ctx.stroke();

      const shakeX = game.shakeTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
      const shakeY = game.shakeTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
      ctx.save();
      ctx.translate(-game.cameraX + shakeX, -game.cameraY + shakeY);

      const camLeft = game.cameraX - 100;
      const camRight = game.cameraX + activeViewW + 100;

      for (const hint of HINT_TABLETS) {
        if (hint.x + 70 < camLeft || hint.x - 70 > camRight) continue;
        ctx.fillStyle = "rgba(255,255,255,0.035)";
        ctx.strokeStyle = "rgba(226,232,240,0.12)";
        ctx.lineWidth = 1;
        ctx.fillRect(hint.x - 62, hint.y - 20, 124, 40);
        ctx.strokeRect(hint.x - 62, hint.y - 20, 124, 40);
        ctx.fillStyle = "rgba(241,245,249,0.55)";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText(hint.title, hint.x, hint.y - 4);
        ctx.fillStyle = "rgba(148,163,184,0.75)";
        ctx.font = "9px monospace";
        ctx.fillText(hint.sub, hint.x, hint.y + 10);
      }

      for (const plat of PLATFORMS) {
        if (plat.x + plat.w < camLeft || plat.x > camRight) continue;
        ctx.fillStyle = "#141c2f";
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = plat.wallClimbable ? "#e2e8f0" : "#cbd5e1";
        ctx.fillRect(plat.x, plat.y, plat.w, 3);
        ctx.strokeStyle = "rgba(248,250,252,0.2)";
        ctx.lineWidth = 1;
        ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
      }

      // Shortcut Bridge (if unlocked via Lever)
      if (
        game.shortcutUnlocked &&
        SHORTCUT_LEVER.bridge.x + SHORTCUT_LEVER.bridge.w >= camLeft &&
        SHORTCUT_LEVER.bridge.x <= camRight
      ) {
        const sb = SHORTCUT_LEVER.bridge;
        ctx.fillStyle = "rgba(34, 211, 238, 0.16)";
        ctx.fillRect(sb.x, sb.y, sb.w, sb.h);
        ctx.fillStyle = "#67e8f9";
        ctx.fillRect(sb.x, sb.y, sb.w, 3);
        ctx.strokeStyle = "rgba(103, 232, 249, 0.45)";
        ctx.strokeRect(sb.x, sb.y, sb.w, sb.h);
      }

      // Section 2 Shortcut Lever
      if (SHORTCUT_LEVER.x + 30 >= camLeft && SHORTCUT_LEVER.x - 30 <= camRight) {
        const lx = SHORTCUT_LEVER.x;
        const ly = SHORTCUT_LEVER.y;
        ctx.fillStyle = "#334155";
        ctx.fillRect(lx - 8, ly - 8, 16, 8);
        ctx.save();
        ctx.translate(lx, ly - 8);
        ctx.rotate(game.shortcutUnlocked ? 0.52 : -0.52);
        ctx.strokeStyle = game.shortcutUnlocked ? "#67e8f9" : "#f8fafc";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -24);
        ctx.stroke();
        ctx.fillStyle = game.shortcutUnlocked ? "#22d3ee" : "#cbd5e1";
        ctx.beginPath();
        ctx.arc(0, -24, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (
        !game.sealWall.broken &&
        game.sealWall.x + game.sealWall.w >= camLeft &&
        game.sealWall.x <= camRight
      ) {
        const sw = game.sealWall;
        ctx.fillStyle = "#334155";
        ctx.fillRect(sw.x, sw.y, sw.w, sw.h);
        ctx.strokeStyle = "#f8fafc";
        ctx.strokeRect(sw.x, sw.y, sw.w, sw.h);
        ctx.strokeStyle = sw.hp < 2 ? "#22d3ee" : "rgba(255,255,255,0.45)";
        ctx.beginPath();
        ctx.moveTo(sw.x + 4, sw.y + 25);
        ctx.lineTo(sw.x + 15, sw.y + 58);
        ctx.lineTo(sw.x + 6, sw.y + 98);
        ctx.stroke();
      }

      if (game.arenaState === "active") {
        ctx.fillStyle = "rgba(248, 250, 252, 0.25)";
        ctx.fillRect(
          ARENA_CONFIG.leftGate.x,
          ARENA_CONFIG.leftGate.y,
          ARENA_CONFIG.leftGate.w,
          ARENA_CONFIG.leftGate.h
        );
        ctx.fillRect(
          ARENA_CONFIG.rightGate.x,
          ARENA_CONFIG.rightGate.y,
          ARENA_CONFIG.rightGate.w,
          ARENA_CONFIG.rightGate.h
        );
        ctx.strokeStyle = "#ffffff";
        ctx.strokeRect(
          ARENA_CONFIG.leftGate.x,
          ARENA_CONFIG.leftGate.y,
          ARENA_CONFIG.leftGate.w,
          ARENA_CONFIG.leftGate.h
        );
        ctx.strokeRect(
          ARENA_CONFIG.rightGate.x,
          ARENA_CONFIG.rightGate.y,
          ARENA_CONFIG.rightGate.w,
          ARENA_CONFIG.rightGate.h
        );
      }

      for (const th of THORNS) {
        if (th.x + th.w < camLeft || th.x > camRight) continue;
        ctx.fillStyle = "#070910";
        ctx.fillRect(th.x, th.y + 12, th.w, th.h - 12);
        const startX = Math.max(
          th.x,
          Math.floor((camLeft - th.x) / 14) * 14 + th.x
        );
        const endX = Math.min(th.x + th.w, camRight);
        ctx.beginPath();
        for (let tx = startX; tx < endX; tx += 14) {
          ctx.moveTo(tx, th.y + 18);
          ctx.lineTo(tx + 7, th.y);
          ctx.lineTo(tx + 14, th.y + 18);
        }
        ctx.closePath();
        ctx.fillStyle = "#475569";
        ctx.fill();
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      for (const rs of RETRACTABLE_SPIKES) {
        if (rs.x + rs.w < camLeft || rs.x > camRight) continue;
        const cyc = (game.elapsed + rs.phaseOffset) % rs.period;
        const extended = cyc >= rs.period * 0.52;
        const warning = !extended && cyc >= rs.period * 0.36;

        ctx.fillStyle = warning ? "rgba(251, 191, 36, 0.45)" : "#1e293b";
        ctx.fillRect(rs.x, rs.y + 10, rs.w, 6);

        if (extended) {
          ctx.beginPath();
          for (let tx = rs.x; tx < rs.x + rs.w; tx += 14) {
            ctx.moveTo(tx, rs.y + rs.h);
            ctx.lineTo(tx + 7, rs.y - 2);
            ctx.lineTo(tx + 14, rs.y + rs.h);
          }
          ctx.closePath();
          ctx.fillStyle = "#f8fafc";
          ctx.fill();
        }
      }

      for (const saw of activeSaws) {
        if (saw.x + saw.r + 40 < camLeft || saw.x - saw.r - 40 > camRight) continue;
        if (saw.x1 !== undefined && saw.x2 !== undefined) {
          ctx.strokeStyle = "rgba(226, 232, 240, 0.25)";
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(saw.x1, saw.y);
          ctx.lineTo(saw.x2, saw.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (saw.y1 !== undefined && saw.y2 !== undefined) {
          ctx.strokeStyle = "rgba(226, 232, 240, 0.25)";
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(saw.cx, saw.y1);
          ctx.lineTo(saw.cx, saw.y2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        const sprite = getSawSprite(saw.r);
        ctx.save();
        ctx.translate(saw.x, saw.y);
        ctx.rotate(game.elapsed * 14);
        ctx.drawImage(
          sprite.canvas,
          -sprite.half,
          -sprite.half,
          sprite.half * 2,
          sprite.half * 2
        );
        ctx.restore();
      }

      for (const cp of CHECKPOINTS) {
        if (cp.id === 1 || cp.x + 20 < camLeft || cp.x - 20 > camRight) continue;
        const active = game.activeCheckpointId >= cp.id;
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(cp.x - 4, cp.y - 38, 8, 38);
        ctx.beginPath();
        ctx.arc(cp.x, cp.y - 42, 7, 0, Math.PI * 2);
        ctx.fillStyle = active ? "#f8fafc" : "#475569";
        ctx.fill();
      }

      SOUL_TOTEMS.forEach((totem, tIdx) => {
        if (totem.x + 60 < camLeft || totem.x - 60 > camRight) return;
        const glow = game.totemGlow[tIdx] ?? 0;
        ctx.fillStyle = `rgba(248, 250, 252, ${0.1 + glow * 0.25})`;
        ctx.beginPath();
        ctx.arc(totem.x, totem.y - 26, 36 + glow * 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = glow > 0 ? "#ffffff" : "#cbd5e1";
        ctx.beginPath();
        ctx.roundRect(totem.x - 11, totem.y - 46, 22, 46, 6);
        ctx.fill();
        ctx.fillStyle = "#090b10";
        ctx.beginPath();
        ctx.arc(totem.x - 4, totem.y - 30, 2.5, 0, Math.PI * 2);
        ctx.arc(totem.x + 4, totem.y - 30, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      for (const wm of game.wingsmoulds) {
        if (wm.x + 40 < camLeft || wm.x - 40 > camRight) continue;
        ctx.save();
        ctx.translate(wm.x, wm.y);
        const flap = Math.sin(game.elapsed * 9 + wm.phase) * 0.25;
        ctx.fillStyle = "rgba(248, 250, 252, 0.72)";
        ctx.beginPath();
        ctx.ellipse(-15, -4 + flap * 6, 10, 4, -0.35 + flap, 0, Math.PI * 2);
        ctx.ellipse(15, -4 + flap * 6, 10, 4, 0.35 - flap, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, 0, wm.r, 0, Math.PI * 2);
        ctx.fillStyle = wm.hitFlash > 0 ? "#ffffff" : "#1e293b";
        ctx.fill();
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = "#04060a";
        ctx.beginPath();
        ctx.arc(-5, -1, 3, 0, Math.PI * 2);
        ctx.arc(5, -1, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const km of game.kingsmoulds) {
        if (km.dead || km.x + km.w + 20 < camLeft || km.x - 20 > camRight) continue;
        ctx.save();
        ctx.translate(km.x + km.w / 2, km.y + km.h / 2);
        ctx.fillStyle = km.hitFlash > 0 ? "#ffffff" : "#090d16";
        ctx.fillRect(-14, -18, 28, 42);
        ctx.fillStyle = km.telegraphTimer > 0 ? "#fde047" : "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(-14, -12);
        ctx.lineTo(-10, -28);
        ctx.lineTo(0, -20);
        ctx.lineTo(10, -28);
        ctx.lineTo(14, -12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = km.telegraphTimer > 0 ? "#f43f5e" : "#22d3ee";
        ctx.fillRect(-7, -14, 4, 5);
        ctx.fillRect(3, -14, 4, 5);
        for (let h = 0; h < km.maxHp; h += 1) {
          ctx.fillStyle = h < km.hp ? "#f8fafc" : "rgba(255,255,255,0.2)";
          ctx.fillRect(-12 + h * 7, -36, 5, 3);
        }
        ctx.restore();
      }

      // Vengeful Spirit Soul Spells
      for (const sp of game.spells) {
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(0, 0, 18, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const b of game.blades) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(game.elapsed * 16);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 1.35);
        ctx.stroke();
        ctx.restore();
      }

      // Seal of Binding Shrine
      if (ARENA_CONFIG.shrineX + 80 >= camLeft && ARENA_CONFIG.shrineX - 80 <= camRight) {
        const sx = ARENA_CONFIG.shrineX;
        const sy = ARENA_CONFIG.shrineFloorY;
        ctx.fillStyle =
          game.arenaState === "cleared"
            ? "rgba(248, 250, 252, 0.14)"
            : "rgba(148, 163, 184, 0.08)";
        ctx.beginPath();
        ctx.arc(sx, sy - 40, 74, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx, sy - 40, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = game.arenaState === "cleared" ? "#ffffff" : "#475569";
        ctx.fillRect(sx - 12, sy - 65, 24, 65);
        ctx.beginPath();
        ctx.arc(sx, sy - 75, 10, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const a of game.afterimages) {
        if (a.x + 24 < camLeft || a.x - 10 > camRight) continue;
        ctx.save();
        ctx.globalAlpha = a.alpha * 0.6;
        ctx.fillStyle = p.superDashDir !== 0 ? "#f472b6" : "#e2e8f0";
        ctx.beginPath();
        ctx.roundRect(a.x + 2, a.y + 4, 16, 24, 6);
        ctx.fill();
        ctx.restore();
      }

      const drawKnight = () => {
        if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 18) % 2 === 0) {
          return;
        }
        const cx = p.x + p.w / 2;
        const cy = p.y + p.h / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(p.facing, 1);

        // Focus Heal radial Soul ring (Hold A)
        if (p.focusHealProgress > 0) {
          const healPct = Math.min(1, p.focusHealProgress / 0.58);
          ctx.strokeStyle = "rgba(248, 250, 252, 0.3)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 22, -Math.PI / 2, -Math.PI / 2 + healPct * Math.PI * 2);
          ctx.stroke();
        }

        // Crystal Heart charge aura & active Crystal Dash lance
        if (p.crystalCharge > 0) {
          const pct = Math.min(1, p.crystalCharge / 0.38);
          ctx.strokeStyle = "rgba(244, 114, 182, 0.35)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 20, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#f472b6";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 20, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
          ctx.stroke();
        } else if (p.superDashDir !== 0) {
          ctx.save();
          ctx.strokeStyle = "#f472b6";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(18, 0);
          ctx.lineTo(-16, -15);
          ctx.moveTo(18, 0);
          ctx.lineTo(-16, 15);
          ctx.stroke();
          ctx.fillStyle = "rgba(244, 114, 182, 0.28)";
          ctx.fillRect(-34, -6, 30, 12);
          ctx.restore();
        }

        // Great Slash Nail Art ready aura
        if (p.nailReady) {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, 21, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (p.wingsFlashTimer > 0) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, p.wingsFlashTimer * 3.5);
          ctx.fillStyle = "#f8fafc";
          ctx.beginPath();
          ctx.ellipse(-10, 0, 16, 5, -0.45, 0, Math.PI * 2);
          ctx.ellipse(8, 2, 13, 4.5, 0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.fillStyle = p.diveTimer > 0 ? "#f8fafc" : "#334155";
        ctx.beginPath();
        ctx.moveTo(-8, 1);
        ctx.lineTo(8, 1);
        ctx.lineTo(10, 14);
        ctx.lineTo(3, 12);
        ctx.lineTo(0, 15);
        ctx.lineTo(-4, 12);
        ctx.lineTo(-10, 14);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#05070c";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(-8, -3);
        ctx.quadraticCurveTo(-10, -11, -7, -17);
        ctx.quadraticCurveTo(-4, -14, -3, -10);
        ctx.lineTo(3, -10);
        ctx.quadraticCurveTo(5, -14, 7, -17);
        ctx.quadraticCurveTo(10, -11, 8, -3);
        ctx.quadraticCurveTo(9, 4, 0, 4);
        ctx.quadraticCurveTo(-9, 4, -8, -3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#04060a";
        ctx.beginPath();
        ctx.ellipse(-2.5, -3.5, 2.3, 3.6, 0, 0, Math.PI * 2);
        ctx.ellipse(4.5, -3.5, 2.1, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.slashTimer > 0) {
          ctx.save();
          ctx.translate(cx, cy);
          let angle = p.facing === 1 ? 0 : Math.PI;
          if (p.slashDir === "down") angle = Math.PI / 2;
          else if (p.slashDir === "up") angle = -Math.PI / 2;
          ctx.rotate(angle);
          ctx.strokeStyle = p.slashPower > 1 ? "#fde047" : "#ffffff";
          ctx.lineWidth = p.slashPower > 1 ? 8 : 5;
          ctx.beginPath();
          ctx.arc(10, 0, p.slashRadius, -0.82, 0.82);
          ctx.stroke();
          ctx.restore();
        }
      };

      drawKnight();

      for (const pt of game.particles) {
        if (pt.x + 8 < camLeft || pt.x - 8 > camRight) continue;
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      if (game.bannerTimer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, game.bannerTimer * 1.4);
        ctx.fillStyle = "rgba(8, 12, 22, 0.74)";
        ctx.fillRect(activeViewW / 2 - 170, 24, 340, 34);
        ctx.strokeStyle = "rgba(248, 250, 252, 0.35)";
        ctx.strokeRect(activeViewW / 2 - 170, 24, 340, 34);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 12px monospace";
        ctx.textAlign = "center";
        ctx.fillText(game.bannerText, activeViewW / 2, 45);
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
    };
  }, [canPlayKeyboard, open, playTone]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col w-screen h-[100dvh] bg-[#04060d]"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Hollow Knight Path of Pain Fullscreen Mini-Game"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-1 min-h-0 w-full flex-col overflow-hidden bg-[#080c16]"
          >
            {/* Top Vessel HUD */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-white/[0.1] bg-[#0d1322] px-4 py-2.5 sm:py-3">
              <div className="flex items-center gap-3">
                <div
                  title={`Soul: ${hud.soul}% (Hold A Heal • Tap A Spell)`}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-200/80 bg-[#05070e] overflow-hidden shadow-[0_0_16px_rgba(255,255,255,0.22)]"
                >
                  <div
                    style={{ height: `${hud.soul}%` }}
                    className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-300 to-white transition-[height] duration-150"
                  />
                  <span className="relative z-10 text-[9px] font-mono font-bold text-slate-950 mix-blend-difference">
                    {hud.soul}
                  </span>
                </div>

                <div className="flex items-center gap-1.5" aria-label="Health masks">
                  {Array.from({ length: hud.maxHp }, (_, i) => {
                    const filled = i < hud.hp;
                    return (
                      <span
                        key={i}
                        className={`h-4 w-3.5 rounded-t-full rounded-b-md border transition-colors duration-150 ${
                          filled
                            ? "border-white bg-slate-100 shadow-[0_0_8px_rgba(255,255,255,0.45)]"
                            : "border-slate-600 bg-slate-900/80 opacity-45"
                        }`}
                      />
                    );
                  })}
                </div>

                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 py-1 text-[11px] font-mono text-slate-200">
                  <Shield className="h-3 w-3 text-cyan-300" />
                  {hud.section}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 py-1 text-xs font-mono text-slate-300">
                  <span>Hits: {hud.deaths}</span>
                  <span className="text-slate-600">•</span>
                  <span>{hud.elapsedSec}s</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    pausedRef.current = !pausedRef.current;
                    setHud((h) => ({ ...h, paused: pausedRef.current }));
                  }}
                  title="Pause (Esc)"
                  aria-label="Pause game"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
                >
                  {hud.paused ? (
                    <Play className="h-3.5 w-3.5" />
                  ) : (
                    <Pause className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={triggerRestart}
                  title="Restart Path of Pain (R)"
                  aria-label="Restart Path of Pain"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={toggleNativeFullscreen}
                  title={nativeFullscreen ? "Exit browser fullscreen" : "Enter browser fullscreen"}
                  aria-label={nativeFullscreen ? "Exit browser fullscreen" : "Enter browser fullscreen"}
                  className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
                >
                  {nativeFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close game"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Fullscreen Canvas Arena */}
            <div className="relative flex-1 min-h-0 w-full bg-[#04060d]">
              {!canPlayKeyboard ? (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.05] text-cyan-300">
                    <Keyboard className="h-7 w-7" />
                  </div>
                  <h3 className="text-xl font-semibold text-white">
                    Physical Keyboard Required
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-slate-400">
                    Hollow Knight: Path of Pain is only playable on desktop devices with a physical keyboard.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 rounded-xl bg-white px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-100 transition-colors cursor-pointer"
                  >
                    Back to Portfolio
                  </button>
                </div>
              ) : (
                <canvas ref={canvasRef} className="block h-full w-full" />
              )}

              {/* Pause Overlay (Press Esc) */}
              {hud.paused && hud.status === "playing" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm p-6 text-center">
                  <div className="text-xs font-mono uppercase tracking-[0.25em] text-cyan-300 mb-2">
                    Paused
                  </div>
                  <h3 className="text-2xl font-semibold text-white">
                    Path of Pain
                  </h3>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={resumePlay}
                      className="rounded-xl bg-white px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-100 transition-colors cursor-pointer"
                    >
                      Resume (Esc)
                    </button>
                    <button
                      type="button"
                      onClick={triggerRestart}
                      className="rounded-xl border border-white/20 bg-white/[0.06] px-4 py-2.5 text-xs font-medium text-white hover:bg-white/[0.12] transition-colors cursor-pointer"
                    >
                      Restart Run
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-2.5 text-xs font-medium text-rose-200 hover:bg-rose-500/25 transition-colors cursor-pointer"
                    >
                      Exit to Portfolio
                    </button>
                  </div>
                </div>
              )}

              {/* Win / Game Over Overlay */}
              {(hud.status === "won" || hud.status === "dead") && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/78 backdrop-blur-sm p-6 text-center">
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.25em] text-cyan-200 mb-2">
                    <Sparkles className="h-3.5 w-3.5" />
                    {hud.status === "won"
                      ? "Seal of Binding Claimed"
                      : "Vessel Shattered"}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-white">
                    {hud.status === "won"
                      ? "Path of Pain Conquered!"
                      : "Fallen in the White Palace"}
                  </h3>
                  <p className="mt-2 text-sm font-mono text-slate-300">
                    Time: {hud.elapsedSec}s • Hazard Hits: {hud.deaths}
                  </p>
                  <div className="mt-6 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={triggerRestart}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-100 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Run Again
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-4 py-2.5 text-xs font-medium text-white hover:bg-white/[0.12] transition-colors cursor-pointer"
                    >
                      Back to Portfolio
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Official Hollow Knight PC Default Controls Legend */}
            <div className="shrink-0 border-t border-white/[0.08] bg-[#0b101d] px-4 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span>
                    <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 text-slate-200">
                      ←↑↓→
                    </kbd>{" "}
                    Move/Look
                  </span>
                  <span>
                    <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 text-slate-200">
                      Z
                    </kbd>{" "}
                    Jump
                  </span>
                  <span>
                    <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 text-slate-200">
                      X
                    </kbd>{" "}
                    Attack/Art (Hold ↓ Pogo)
                  </span>
                  <span>
                    <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 text-slate-200">
                      C
                    </kbd>{" "}
                    Dash
                  </span>
                  <span>
                    <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 text-slate-200">
                      A
                    </kbd>{" "}
                    Focus / Spell
                  </span>
                  <span>
                    <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 text-slate-200">
                      S
                    </kbd>{" "}
                    Crystal Dash (Hold • Z/S Cancel)
                  </span>
                  <span>
                    <kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 text-slate-200">
                      Esc
                    </kbd>{" "}
                    Pause
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
