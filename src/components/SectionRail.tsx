"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "framer-motion";
import {
  EXPR_COLOR,
  GhostPixelFaceSvg,
  useGhostCompanion,
  useGhostMeta,
  type FaceExpr,
} from "@/components/GhostContext";

interface MoodReaction {
  expr: FaceExpr;
  comment: string;
}

const SPARK_OFFSETS: { dx: number; dy: number; color: string }[] = [
  { dx: -52, dy: -40, color: "#22d3ee" },
  { dx: 48, dy: -44, color: "#fde047" },
  { dx: -64, dy: 4, color: "#f472b6" },
  { dx: 58, dy: 8, color: "#34d399" },
  { dx: -38, dy: 44, color: "#a78bfa" },
  { dx: 40, dy: 42, color: "#fb923c" },
  { dx: 0, dy: -56, color: "#ffffff" },
  { dx: 0, dy: 52, color: "#38bdf8" },
];

const KONAMI_SEQUENCE = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a",
];

const POKE_FRIENDLY: MoodReaction[] = [
  { expr: "happy", comment: "Player 1 poked me! +100 pts." },
  { expr: "smug", comment: "Still sharp at 8 bits per pixel." },
  { expr: "shades", comment: "Looking cool in dark mode, right?" },
  { expr: "heart", comment: "1UP! Keep scrolling, legend." },
  { expr: "super", comment: "Arcade guard ready for duty." },
  { expr: "mischief", comment: "Careful, I might steal your cursor." },
  { expr: "wink", comment: "Zero bugs in this face. Probably." },
  { expr: "nerd", comment: "Running purely on SVG & caffeine." },
];

const POKE_ANNOYED: MoodReaction[] = [
  { expr: "angry", comment: "Hey! Pixel personal space!" },
  { expr: "suspicious", comment: "Do I look like a submit button?!" },
  { expr: "shocked", comment: "Whoa! Easy on the left-clicks!" },
  { expr: "angry", comment: "Stop poking or I dim the lights..." },
];

const POKE_OVERLOAD: MoodReaction[] = [
  { expr: "rage", comment: "LIGHTS OUT! Poke me again to undo!" },
  { expr: "dizzy", comment: "CRITICAL HIT! My pixels are spinning!" },
  { expr: "gameover", comment: "X_X Insert quarter to continue..." },
];

const SHADE_CAST_LINES: MoodReaction[] = [
  { expr: "angry", comment: "Lights out! Click me to turn 'em back on." },
  { expr: "mischief", comment: "Dark shade deployed. Poke me to lift it!" },
  { expr: "shades", comment: "My screen now. Click me to restore!" },
];

const SHADE_LIFT_LINES: MoodReaction[] = [
  { expr: "happy", comment: "Alright, alright—lights back on!" },
  { expr: "wink", comment: "Dark shade dismissed. Nice reflexes!" },
  { expr: "super", comment: "Brightness restored! Back to work." },
];

const SELECTION_QUIPS: MoodReaction[] = [
  { expr: "suspicious", comment: "Highlighting like it's on tomorrow's exam?" },
  { expr: "curious", comment: "Wait... are you quoting me?!" },
  { expr: "nerd", comment: "Ah yes, reading the fine print." },
  { expr: "mischief", comment: "Ctrl+C fingers getting warmed up?" },
  { expr: "smug", comment: "Good choice. That line goes hard." },
  { expr: "excited", comment: "Ooh, spotlighting the good lore!" },
  { expr: "wink", comment: "Highlight approved. Zero typos spotted." },
  { expr: "shades", comment: "Framing that sentence for later?" },
];

const COPY_QUIPS: MoodReaction[] = [
  { expr: "shades", comment: "Yoink! Straight to the clipboard." },
  { expr: "wink", comment: "Paste wisely, fellow developer." },
  { expr: "mischief", comment: "Ctrl+C detected. No bugs included." },
  { expr: "nerd", comment: "Copied cleanly into RAM at O(1)." },
  { expr: "happy", comment: "Clipboard secured! Handle with care." },
  { expr: "smug", comment: "Stealing the secret sauce, huh?" },
];

const PASTE_QUIPS: MoodReaction[] = [
  { expr: "nerd", comment: "Ctrl+V! Pasted straight from StackOverflow?" },
  { expr: "shocked", comment: "Whoa! Hope no secret API keys came with that!" },
  { expr: "shades", comment: "Pasting like a seasoned 10x engineer." },
  { expr: "mischief", comment: "Fresh clipboard drop! Did you read it first?" },
  { expr: "happy", comment: "Ctrl+V delivered cleanly!" },
  { expr: "curious", comment: "Ooh, what masterpiece just landed there?" },
];

const CUT_QUIPS: MoodReaction[] = [
  { expr: "mischief", comment: "Snip snip! Relocating words around?" },
  { expr: "curious", comment: "Ctrl+X?! Gone into clipboard limbo!" },
  { expr: "shocked", comment: "Careful with those scissors, pixel-slinger!" },
];

const CONTEXT_MENU_QUIPS: MoodReaction[] = [
  { expr: "curious", comment: "Inspecting my pixels? Only clean SVGs here!" },
  { expr: "mischief", comment: "Right-click spotted! Checking DevTools?" },
  { expr: "shades", comment: "Open DevTools—wait till you see the console." },
];

const SECTION_REACTIONS: Record<string, MoodReaction[]> = {
  projects: [
    { expr: "super", comment: "Ooh, live builds! Try not to DDoS them." },
    { expr: "nerd", comment: "WebSockets, MapTiler & YOLO vision!" },
    { expr: "excited", comment: "Shipped & deployed—zero smoke today." },
    { expr: "mischief", comment: "Click any card if you dare inspect the stack." },
  ],
  skills: [
    { expr: "nerd", comment: "Java, Python, AI/ML & Quantum... stacked." },
    { expr: "shades", comment: "That is a seriously maxed skill tree." },
    { expr: "curious", comment: "Wait, it even lists Quantum Computing?!" },
    { expr: "smug", comment: "Zero bloatware spotted in this toolkit." },
  ],
  experience: [
    { expr: "super", comment: "Erica Digital & 480 hrs/yr saved!" },
    { expr: "smug", comment: "18% less CPU. My kind of optimization." },
    { expr: "happy", comment: "Prod deployments without breaking prod!" },
    { expr: "nerd", comment: "Splunk logs tamed & CPU trimmed!" },
  ],
  education: [
    { expr: "nerd", comment: "VIT Chennai cleared with 9.33 CGPA!" },
    { expr: "happy", comment: "CS + AI/ML major, powered by coffee." },
    { expr: "shades", comment: "High GPA & still plays video games. Respect." },
  ],
  achievements: [
    { expr: "heart", comment: "Published in AVS Quantum Science!" },
    { expr: "super", comment: "Certified & hackathon battle-tested." },
    { expr: "excited", comment: "4th place in 24hr Hackathon—sleep optional!" },
  ],
  contact: [
    { expr: "happy", comment: "Say hi! Discord webhook is listening." },
    { expr: "wink", comment: "Drop a message—no recruiter bots allowed." },
    { expr: "excited", comment: "Ready to beam your note to Hrishikesh!" },
    { expr: "heart", comment: "Don't be shy—this ghost won't intercept it." },
  ],
};

const IDLE_JOKES: MoodReaction[] = [
  { expr: "smug", comment: "Don't mind me, just guarding pixels." },
  { expr: "sleepy", comment: "Zzz... dreaming in 60fps..." },
  { expr: "curious", comment: "Psst: click the Knight sprite on the left!" },
  { expr: "nerd", comment: "Fun fact: zero divs were harmed here." },
  { expr: "mischief", comment: "I saw you scroll past that typo. Jk." },
  { expr: "happy", comment: "8-Bit approves of good pasta & clean code." },
  { expr: "shades", comment: "Just a friendly floating dark-mode ghost." },
  { expr: "wink", comment: "Try highlighting text—I totally judge it." },
  { expr: "excited", comment: "Pro tip: try typing 'pasta' or Konami code!" },
  { expr: "curious", comment: "Are we hiring, browsing, or procrastinating?" },
];

const TYPING_QUIPS: MoodReaction[] = [
  { expr: "loading", comment: "Keyboard go click-clack!" },
  { expr: "curious", comment: "Ooh, fan mail or job offer?" },
  { expr: "nerd", comment: "Words per minute: impressive." },
  { expr: "happy", comment: "Discord carrier pigeon standing by!" },
  { expr: "excited", comment: "Keep typing, I'm watching every pixel!" },
  { expr: "mischief", comment: "Psst—don't forget to hit Send after!" },
];

const HOVER_FACE_QUIPS: MoodReaction[] = [
  { expr: "smug", comment: "Hovering? Poke me if you dare." },
  { expr: "angry", comment: "Careful, don't smudge the pixels." },
  { expr: "curious", comment: "Yeah, I'm staring right back at you." },
  { expr: "mischief", comment: "Ticklish pixels! Don't double-dare me." },
  { expr: "wink", comment: "Yes, I look good in glow-in-the-dark cyan." },
];

function pickDifferent(
  pool: MoodReaction[],
  lastComment: string
): MoodReaction {
  if (pool.length <= 1) return pool[0];
  const filtered = pool.filter((item) => item.comment !== lastComment);
  const candidates = filtered.length > 0 ? filtered : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

let consoleGreeted = false;
let initialGreetingShown = false;

function SectionRailActive() {
  const {
    powerState,
    expr,
    comment,
    blinking,
    shadeActive,
    playSfx,
    setGhostState,
    registerTapCallback,
  } = useGhostCompanion();

  const [sparkKey, setSparkKey] = useState(0);
  const [partyMode, setPartyMode] = useState(false);

  const areaRef = useRef<HTMLElement>(null);
  const exprRef = useRef<FaceExpr>(expr);
  const shadeRef = useRef(shadeActive);
  const powerRef = useRef(powerState);
  const lastCommentRef = useRef<string>("");
  const moodTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gazeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverFaceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const partyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pokeStreakRef = useRef(0);
  const lastPokeRef = useRef(0);
  const navLockUntilRef = useRef(0);
  const scrollSprintCooldownRef = useRef(0);
  const sectionCooldownRef = useRef(0);
  const typeCooldownRef = useRef(0);
  const idleClickCooldownRef = useRef(0);
  const hoverCueCooldownRef = useRef(0);
  const shadeCooldownRef = useRef(0);
  const hiddenAtRef = useRef<number | null>(null);
  const lastActivityRef = useRef(0);
  const deepSleepRef = useRef(false);
  const speedrunDoneRef = useRef(false);
  const keySeqRef = useRef<string[]>([]);
  const lastPointerRef = useRef({ x: 0, t: 0 });
  const scrollAccumRef = useRef({ dy: 0, start: 0, lastY: 0 });
  const lastSectionRef = useRef<string>("");

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const pupilX = useSpring(rawX, { stiffness: 260, damping: 20 });
  const pupilY = useSpring(rawY, { stiffness: 260, damping: 20 });

  const rawSwerveX = useMotionValue(0);
  const rawSwerveY = useMotionValue(0);
  const rawTilt = useMotionValue(0);
  const swerveX = useSpring(rawSwerveX, { stiffness: 130, damping: 18 });
  const swerveY = useSpring(rawSwerveY, { stiffness: 120, damping: 17 });
  const swerveTilt = useSpring(rawTilt, { stiffness: 140, damping: 16 });

  useEffect(() => {
    exprRef.current = expr;
  }, [expr]);

  useEffect(() => {
    shadeRef.current = shadeActive;
  }, [shadeActive]);

  useEffect(() => {
    powerRef.current = powerState;
    if (powerState === "dying") {
      deepSleepRef.current = false;
      if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
      if (hoverFaceTimerRef.current) clearTimeout(hoverFaceTimerRef.current);
      if (partyTimerRef.current) clearTimeout(partyTimerRef.current);
      rawX.set(0);
      rawY.set(0);
      rawSwerveX.set(0);
      rawSwerveY.set(0);
      rawTilt.set(0);
    }
  }, [powerState, rawSwerveX, rawSwerveY, rawTilt, rawX, rawY]);

  const triggerSparks = useCallback((enableParty = false) => {
    setSparkKey((k) => k + 1);
    if (enableParty) {
      setPartyMode(true);
      if (partyTimerRef.current) clearTimeout(partyTimerRef.current);
      partyTimerRef.current = setTimeout(() => setPartyMode(false), 4800);
    }
  }, []);

  const setMood = useCallback(
    (next: FaceExpr, nextComment = "", ms = 2400) => {
      if (powerRef.current !== "on") return;
      exprRef.current = next;
      if (nextComment) {
        lastCommentRef.current = nextComment;
      }
      setGhostState({ expr: next, comment: nextComment });

      if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
      if (next !== "idle") {
        moodTimerRef.current = setTimeout(() => {
          if (powerRef.current !== "on") return;
          const resting: FaceExpr = shadeRef.current ? "angry" : "idle";
          exprRef.current = resting;
          setGhostState({
            expr: resting,
            comment: shadeRef.current
              ? "Dark shade active. Click me to clear!"
              : "",
          });
        }, ms);
      }
    },
    [setGhostState]
  );

  const castDarkShade = useCallback(
    (customPick?: MoodReaction) => {
      if (powerRef.current !== "on") return;
      const now = performance.now();
      shadeCooldownRef.current = now + 38000;
      shadeRef.current = true;
      setGhostState({ shadeActive: true });
      playSfx("angry");
      const pick =
        customPick ?? pickDifferent(SHADE_CAST_LINES, lastCommentRef.current);
      setMood(pick.expr, pick.comment, 3400);
    },
    [playSfx, setGhostState, setMood]
  );

  // Feature 1 & 5: Console ASCII Greeting + Time-of-Day Welcome
  useEffect(() => {
    if (!consoleGreeted) {
      consoleGreeted = true;
      console.log(
        "%c[8-BIT GHOST]%c Watching pixels at 60fps. Secret: try typing 'pasta', 'brawl', '8bit', or the Konami code outside inputs!",
        "color:#22d3ee;font-weight:bold;background:#090d16;padding:3px 6px;border-radius:4px;",
        "color:#cbd5e1;"
      );
    }

    if (initialGreetingShown) return;
    const greetTimer = setTimeout(() => {
      if (
        initialGreetingShown ||
        powerRef.current !== "on" ||
        exprRef.current !== "idle"
      ) {
        return;
      }
      initialGreetingShown = true;
      const hour = new Date().getHours();
      let greeting: MoodReaction;
      if (hour >= 0 && hour < 5) {
        greeting = {
          expr: "sleepy",
          comment: "Late-night coding session? Dark mode suits us.",
        };
      } else if (hour < 12) {
        greeting = {
          expr: "happy",
          comment: "Good morning, dev! Coffee & pixels loaded.",
        };
      } else if (hour < 18) {
        greeting = {
          expr: "smug",
          comment: "Afternoon build check—everything running crisp!",
        };
      } else {
        greeting = {
          expr: "wink",
          comment: "Good evening! I'm 8-Bit, guarding this portfolio.",
        };
      }
      setMood(greeting.expr, greeting.comment, 3200);
    }, 1800);

    return () => clearTimeout(greetTimer);
  }, [setMood]);

  // Blinking + randomized idle quirks + Feature 4 (Progressive Deep-Idle Routine)
  useEffect(() => {
    lastActivityRef.current = performance.now();

    const blinkLoop = setInterval(() => {
      if (powerRef.current !== "on" || deepSleepRef.current) return;
      if (Math.random() < 0.8) {
        setGhostState({ blinking: true });
        setTimeout(() => {
          if (powerRef.current !== "on") return;
          setGhostState({ blinking: false });
          if (Math.random() < 0.26) {
            setTimeout(() => {
              if (powerRef.current !== "on") return;
              setGhostState({ blinking: true });
              setTimeout(() => setGhostState({ blinking: false }), 100);
            }, 130);
          }
        }, 115);
      }
    }, 3100);

    const idleQuirkLoop = setInterval(() => {
      if (powerRef.current !== "on") return;
      const now = performance.now();

      // Feature 4: Enter deep-sleep after 26s of zero interaction
      if (
        !deepSleepRef.current &&
        !shadeRef.current &&
        now - lastActivityRef.current > 26000
      ) {
        deepSleepRef.current = true;
        rawSwerveY.set(18);
        rawX.set(0);
        rawY.set(4);
        exprRef.current = "sleepy";
        setGhostState({
          expr: "sleepy",
          comment: "Zzz... power-saver nap until you move...",
        });
        return;
      }

      if (deepSleepRef.current || exprRef.current !== "idle") return;

      const roll = Math.random();

      if (!shadeRef.current && now > shadeCooldownRef.current && roll < 0.14) {
        castDarkShade();
        return;
      }

      if (roll < 0.28) {
        const glances: [number, number][] = [
          [-10, -4],
          [-8, 5],
          [7, -4],
          [-11, 0],
          [0, -7],
          [0, 0],
        ];
        const [gx, gy] = glances[Math.floor(Math.random() * glances.length)];
        rawX.set(gx);
        rawY.set(gy);
        rawSwerveX.set(gx * 0.9);
        rawTilt.set(gx * 0.35);
        setTimeout(() => {
          if (
            exprRef.current === "idle" &&
            powerRef.current === "on" &&
            !deepSleepRef.current
          ) {
            rawX.set(0);
            rawY.set(0);
            rawSwerveX.set(0);
            rawTilt.set(0);
          }
        }, 1150);
      } else if (roll < 0.44) {
        rawX.set(-10);
        rawY.set(-2);
        rawTilt.set(-4);
        setMood("suspicious", "", 1500);
        setTimeout(() => {
          if (powerRef.current !== "on" || deepSleepRef.current) return;
          rawX.set(8);
          rawTilt.set(4);
        }, 420);
        setTimeout(() => {
          rawX.set(0);
          rawY.set(0);
          rawTilt.set(0);
        }, 950);
      } else if (roll < 0.56) {
        rawSwerveY.set(22);
        rawTilt.set(5);
        setTimeout(() => {
          if (powerRef.current !== "on" || deepSleepRef.current) return;
          rawSwerveY.set(-12);
          rawTilt.set(-4);
          setMood("mischief", "Boo! Still scrolling?", 1700);
        }, 320);
        setTimeout(() => {
          rawSwerveY.set(0);
          rawTilt.set(0);
        }, 950);
      } else if (roll < 0.74) {
        const quickExprs: FaceExpr[] = [
          "wink",
          "smug",
          "curious",
          "glitch",
          "nerd",
        ];
        const chosen = quickExprs[Math.floor(Math.random() * quickExprs.length)];
        setMood(chosen, "", chosen === "glitch" ? 420 : 1050);
      } else {
        const joke = pickDifferent(IDLE_JOKES, lastCommentRef.current);
        setMood(joke.expr, joke.comment, 3200);
      }
    }, 5600);

    return () => {
      clearInterval(blinkLoop);
      clearInterval(idleQuirkLoop);
    };
  }, [
    castDarkShade,
    rawSwerveX,
    rawSwerveY,
    rawTilt,
    rawX,
    rawY,
    setGhostState,
    setMood,
  ]);

  // Global site interactions, secrets, contextmenu, speedrun & contact celebration
  useEffect(() => {
    scrollAccumRef.current = {
      dy: 0,
      start: performance.now(),
      lastY: window.scrollY,
    };
    lastPointerRef.current = { x: window.innerWidth / 2, t: performance.now() };
    lastActivityRef.current = performance.now();

    let asideCenter = {
      cx: Math.max(200, window.innerWidth - 90),
      cy: window.innerHeight / 2,
    };
    let isWideViewport = window.innerWidth >= 1400;
    const updateAsideCenter = () => {
      isWideViewport = window.innerWidth >= 1400;
      const el = areaRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        asideCenter = {
          cx: rect.left + rect.width / 2,
          cy: rect.top + rect.height / 2,
        };
      }
    };
    updateAsideCenter();

    const markActivity = () => {
      lastActivityRef.current = performance.now();
      if (deepSleepRef.current && powerRef.current === "on") {
        deepSleepRef.current = false;
        rawSwerveY.set(-10);
        setTimeout(() => rawSwerveY.set(0), 260);
        playSfx("chirp");
        setMood("shocked", "I WASN'T SLEEPING! Guarding at 100%!", 2600);
      }
    };

    let moveRafId = 0;
    let pendingPointerX = 0;
    let pendingPointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || powerRef.current !== "on") return;
      markActivity();

      // Skip floating pupil/swerve math cleanly when viewport < 1400px (side rail hidden)
      if (!isWideViewport) return;

      pendingPointerX = e.clientX;
      pendingPointerY = e.clientY;
      if (moveRafId) return;

      moveRafId = requestAnimationFrame(() => {
        moveRafId = 0;
        if (powerRef.current !== "on") return;
        const { cx, cy } = asideCenter;
        const dx = pendingPointerX - cx;
        const dy = pendingPointerY - cy;

        const leftSpan = Math.max(300, cx * 0.72);
        const rightSpan = Math.max(70, window.innerWidth - cx);
        const nx =
          dx < 0
            ? Math.max(-10.5, (dx / leftSpan) * 10.5)
            : Math.min(8.5, (dx / rightSpan) * 8.5);

        const vSpan = Math.max(200, window.innerHeight * 0.36);
        const ny = Math.max(-8.5, Math.min(6.5, (dy / vSpan) * 8));

        rawX.set(nx);
        rawY.set(ny);

        const now = performance.now();
        const dt = Math.max(16, now - lastPointerRef.current.t);
        const vx = (pendingPointerX - lastPointerRef.current.x) / dt;
        lastPointerRef.current = { x: pendingPointerX, t: now };

        const xRatio = pendingPointerX / Math.max(1, window.innerWidth) - 0.5;
        const yRatio = pendingPointerY / Math.max(1, window.innerHeight) - 0.5;
        const dist = Math.hypot(dx, dy);

        const proxPull = dist < 240 ? ((240 - dist) / 240) * -10 : 0;
        const targetSwerveX = Math.max(
          -28,
          Math.min(8, xRatio * 24 - 8 + proxPull)
        );
        const targetSwerveY = Math.max(-40, Math.min(40, yRatio * 68));
        const targetTilt = Math.max(
          -7,
          Math.min(7, yRatio * 5 + Math.max(-4, Math.min(4, vx * 2.5)))
        );

        rawSwerveX.set(targetSwerveX);
        rawSwerveY.set(targetSwerveY);
        rawTilt.set(targetTilt);

        if (gazeTimerRef.current) clearTimeout(gazeTimerRef.current);
        gazeTimerRef.current = setTimeout(() => {
          if (!deepSleepRef.current) {
            rawX.set(0);
            rawY.set(0);
            rawSwerveX.set(0);
            rawSwerveY.set(0);
            rawTilt.set(0);
          }
        }, 2200);
      });
    };

    const onPointerLeave = () => {
      if (deepSleepRef.current) return;
      rawX.set(0);
      rawY.set(0);
      rawSwerveX.set(0);
      rawSwerveY.set(0);
      rawTilt.set(0);
    };

    const onDocumentClick = (e: MouseEvent) => {
      if (powerRef.current !== "on") return;
      markActivity();

      const target = e.target as HTMLElement | null;
      if (
        !target ||
        areaRef.current?.contains(target) ||
        target.closest("[data-ghost-dock='true']")
      ) {
        return;
      }

      const interactive = target.closest("button, a, [role='button']");
      if (!interactive) {
        const now = performance.now();
        if (now > idleClickCooldownRef.current && Math.random() < 0.32) {
          idleClickCooldownRef.current = now + 4500;
          const emptyQuips: MoodReaction[] = [
            { expr: "curious", comment: "Checking if that pixel hides loot?" },
            { expr: "suspicious", comment: "Nothing clickable there, friend." },
            { expr: "smug", comment: "Just dark-mode void over there." },
          ];
          const pick = pickDifferent(emptyQuips, lastCommentRef.current);
          setMood(pick.expr, pick.comment, 2200);
        }
        return;
      }

      const text = (
        interactive.getAttribute("aria-label") ||
        interactive.textContent ||
        ""
      ).toLowerCase();
      const inNav = Boolean(interactive.closest("header, nav"));

      if (inNav) {
        navLockUntilRef.current = performance.now() + 1300;
      }

      if (
        shadeRef.current &&
        (text.includes("hallownest") ||
          text.includes("play") ||
          text.includes("details"))
      ) {
        shadeRef.current = false;
        setGhostState({ shadeActive: false });
      }

      playSfx("chirp");

      if (text.includes("hallownest") || text.includes("play")) {
        const pool: MoodReaction[] = [
          { expr: "super", comment: "Boss fight?! Watch the spikes!" },
          { expr: "excited", comment: "8-Bit cheering for the Knight!" },
          { expr: "mischief", comment: "Pogo-slash everything, trust me." },
        ];
        const pick = pickDifferent(pool, lastCommentRef.current);
        setMood(pick.expr, pick.comment, 2600);
      } else if (text.includes("send") || text.includes("deliver")) {
        const pool: MoodReaction[] = [
          { expr: "loading", comment: "Dispatching packet to Discord..." },
          { expr: "curious", comment: "Fingers crossed—sending!" },
        ];
        const pick = pickDifferent(pool, lastCommentRef.current);
        setMood(pick.expr, pick.comment, 2200);
      } else if (text.includes("copy")) {
        const pick = pickDifferent(COPY_QUIPS, lastCommentRef.current);
        setMood(pick.expr, pick.comment, 2200);
      } else if (
        text.includes("whoami") ||
        text.includes("stack") ||
        text.includes("fun_facts")
      ) {
        const pool: MoodReaction[] = [
          { expr: "nerd", comment: "Snooping in zsh? No rm -rf pls!" },
          { expr: "happy", comment: "Fun fact: 8-Bit runs on pasta too." },
          { expr: "curious", comment: "Reading the developer lore, nice." },
        ];
        const pick = pickDifferent(pool, lastCommentRef.current);
        setMood(pick.expr, pick.comment, 2400);
      } else if (
        text.includes("github") ||
        text.includes("live") ||
        text.includes("linkedin") ||
        text.includes("leetcode") ||
        text.includes("verify") ||
        text.includes("research")
      ) {
        const pool: MoodReaction[] = [
          { expr: "shades", comment: "Checking the receipts. Respect." },
          { expr: "super", comment: "Opening external portal..." },
          { expr: "excited", comment: "Warning: cool code ahead!" },
        ];
        const pick = pickDifferent(pool, lastCommentRef.current);
        setMood(pick.expr, pick.comment, 2400);
      } else if (inNav) {
        const pool: MoodReaction[] = [
          { expr: "wink", comment: "Teleporting across sections!" },
          { expr: "smug", comment: "Taking the express navbar lane." },
          { expr: "curious", comment: "Next stop: more clean engineering." },
        ];
        const pick = pickDifferent(pool, lastCommentRef.current);
        setMood(pick.expr, pick.comment, 2000);
      } else {
        const pool: MoodReaction[] = [
          { expr: "happy", comment: "Ooh, inspecting the details!" },
          { expr: "nerd", comment: "Click-to-code ratio looking solid." },
          { expr: "wink", comment: "Nice click! Crisp responsiveness." },
          { expr: "curious", comment: "Wait, what did that unlock?!" },
        ];
        const pick = pickDifferent(pool, lastCommentRef.current);
        setMood(pick.expr, pick.comment, 2200);
      }
    };

    const onDoubleClick = (e: MouseEvent) => {
      if (powerRef.current !== "on") return;
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        areaRef.current?.contains(target) ||
        target.closest("[data-ghost-dock='true']")
      ) {
        return;
      }
      playSfx("poke");
      const pool: MoodReaction[] = [
        { expr: "shocked", comment: "Double-click?! Someone's caffeinated!" },
        { expr: "dizzy", comment: "Whoa, two clicks at once?!" },
      ];
      const pick = pickDifferent(pool, lastCommentRef.current);
      setMood(pick.expr, pick.comment, 2100);
    };

    // Feature 1: Right-click / DevTools awareness
    const onContextMenu = () => {
      if (powerRef.current !== "on") return;
      markActivity();
      playSfx("chirp");
      const pick = pickDifferent(CONTEXT_MENU_QUIPS, lastCommentRef.current);
      setMood(pick.expr, pick.comment, 2700);
    };

    const onMouseOver = (e: MouseEvent) => {
      if (powerRef.current !== "on" || deepSleepRef.current) return;
      const now = performance.now();
      if (now < hoverCueCooldownRef.current || exprRef.current !== "idle") {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        areaRef.current?.contains(target) ||
        target.closest("[data-ghost-dock='true']")
      ) {
        return;
      }

      const hoverEl = target.closest(
        "button, a, [role='button'], .spotlight-card"
      );
      if (!hoverEl) return;

      const rawText =
        hoverEl.getAttribute("aria-label") ||
        (hoverEl.matches(".spotlight-card")
          ? hoverEl.querySelector("h3")?.textContent
          : hoverEl.textContent) ||
        "";
      const text = rawText.toLowerCase();

      const triggerHoverQuip = (
        pool: MoodReaction[],
        chance = 0.65,
        ms = 2100
      ) => {
        if (Math.random() > chance) return;
        hoverCueCooldownRef.current = now + 7800;
        const pick = pickDifferent(pool, lastCommentRef.current);
        setMood(pick.expr, pick.comment, ms);
      };

      if (text.includes("hallownest") || text.includes("play")) {
        triggerHoverQuip(
          [
            {
              expr: "excited",
              comment: "Eyeing Hallownest? Down-slash pogo saves lives!",
            },
            { expr: "mischief", comment: "8-Bit dares you to beat the trial!" },
          ],
          0.75
        );
      } else if (text.includes("send")) {
        triggerHoverQuip(
          [
            {
              expr: "curious",
              comment: "Ready to launch that message via Discord?",
            },
            { expr: "happy", comment: "One click and I beam it over!" },
          ],
          0.6
        );
      } else if (text.includes("quantum") || text.includes("qnn")) {
        triggerHoverQuip(
          [
            {
              expr: "shocked",
              comment: "Quantum neural nets? My qubits just oscillated.",
            },
            {
              expr: "nerd",
              comment: "Ah yes, casual quantum physics before lunch.",
            },
          ],
          0.6
        );
      } else if (
        text.includes("github") ||
        text.includes("leetcode") ||
        text.includes("linkedin")
      ) {
        triggerHoverQuip(
          [
            {
              expr: "shades",
              comment: "Checking the stats & green commit graphs!",
            },
            { expr: "wink", comment: "Careful, those repos might impress you." },
          ],
          0.55
        );
      } else if (text.includes("pasta") || text.includes("gamer")) {
        triggerHoverQuip(
          [
            {
              expr: "heart",
              comment: "Pasta + gaming = supreme engineering fuel.",
            },
          ],
          0.7
        );
      } else if (
        text.includes("bank of america") ||
        text.includes("erica") ||
        text.includes("480")
      ) {
        triggerHoverQuip(
          [
            {
              expr: "super",
              comment: "82% fewer support calls—Erica stays winning!",
            },
            {
              expr: "smug",
              comment: "Enterprise scale without dropping frames.",
            },
          ],
          0.55
        );
      } else if (
        text.includes("java") ||
        text.includes("python") ||
        text.includes("spring") ||
        text.includes("aws") ||
        text.includes("llm") ||
        text.includes("yolo")
      ) {
        triggerHoverQuip(
          [
            { expr: "nerd", comment: "Ooh, hovering the heavy-artillery stack!" },
            { expr: "curious", comment: "Yes, all battle-tested in real prod." },
          ],
          0.45
        );
      } else if (text.includes("scroll to")) {
        triggerHoverQuip(
          [{ expr: "curious", comment: "Catching a wave on the left rail?" }],
          0.45
        );
      }
    };

    const handleSelection = () => {
      if (powerRef.current !== "on") return;
      if (selectTimerRef.current) clearTimeout(selectTimerRef.current);
      selectTimerRef.current = setTimeout(() => {
        if (powerRef.current !== "on") return;
        const sel = window.getSelection()?.toString().trim() ?? "";
        if (sel.length < 4) return;
        playSfx("chirp");
        const lower = sel.toLowerCase();

        if (
          lower.includes("quantum") ||
          lower.includes("qnn") ||
          lower.includes("qml")
        ) {
          setMood(
            "shocked",
            "Quantum ML?! Even my qubits are impressed.",
            3000
          );
        } else if (
          lower.includes("bank of america") ||
          lower.includes("erica") ||
          lower.includes("480")
        ) {
          setMood("super", "480 hrs saved? Pure automation flex!", 2900);
        } else if (lower.includes("pasta") || lower.includes("gamer")) {
          setMood("heart", "Pasta + gaming = optimal runtime fuel.", 2900);
        } else if (
          lower.includes("java") ||
          lower.includes("python") ||
          lower.includes("spring") ||
          lower.includes("react") ||
          lower.includes("llm")
        ) {
          setMood("nerd", "Scanning tech stack keywords, recruiter?", 2800);
        } else if (lower.includes("9.33") || lower.includes("cgpa")) {
          setMood("shades", "9.33 CGPA spotlighted. Respect.", 2800);
        } else {
          const pick = pickDifferent(SELECTION_QUIPS, lastCommentRef.current);
          setMood(pick.expr, pick.comment, 2700);
        }
      }, 280);
    };

    const onCopy = () => {
      if (powerRef.current !== "on") return;
      playSfx("chirp");
      const pick = pickDifferent(COPY_QUIPS, lastCommentRef.current);
      setMood(pick.expr, pick.comment, 2400);
    };

    const onPaste = (e: ClipboardEvent) => {
      if (powerRef.current !== "on") return;
      markActivity();
      playSfx("poke");
      const pasted = e.clipboardData?.getData("text") ?? "";
      if (pasted.length > 80) {
        setMood("shocked", "Whoa, whole manifesto pasted at warp speed!", 2600);
      } else if (pasted.includes("@")) {
        setMood("wink", "Nice email drop! Clean Ctrl+V.", 2400);
      } else {
        const pick = pickDifferent(PASTE_QUIPS, lastCommentRef.current);
        setMood(pick.expr, pick.comment, 2500);
      }
    };

    const onCut = () => {
      if (powerRef.current !== "on") return;
      playSfx("chirp");
      const pick = pickDifferent(CUT_QUIPS, lastCommentRef.current);
      setMood(pick.expr, pick.comment, 2300);
    };

    // Feature 3: Secret Typed Words + Konami Code + Shortcuts
    const onKeyDown = (e: KeyboardEvent) => {
      if (powerRef.current !== "on") return;
      markActivity();

      if (e.key === "Escape" && shadeRef.current) {
        shadeRef.current = false;
        setGhostState({ shadeActive: false });
        playSfx("chirp");
        setMood("wink", "Escape key?! Fine—lights restored.", 2300);
        return;
      }

      const tagName = (e.target as HTMLElement | null)?.tagName;
      if (tagName === "INPUT" || tagName === "TEXTAREA") return;

      const keyLower = e.key.toLowerCase();
      keySeqRef.current = [...keySeqRef.current, keyLower].slice(-12);

      // Check Konami Code
      const last10 = keySeqRef.current.slice(-10);
      if (
        last10.length === 10 &&
        KONAMI_SEQUENCE.every((k, i) => last10[i] === k)
      ) {
        keySeqRef.current = [];
        triggerSparks(true);
        playSfx("coin");
        setTimeout(() => playSfx("happy"), 150);
        setMood(
          "super",
          "KONAMI CODE UNLOCKED!! Rainbow party mode!",
          4400
        );
        return;
      }

      // Check typed secret words
      const wordTail = keySeqRef.current
        .filter((k) => k.length === 1)
        .join("");

      if (wordTail.endsWith("pasta")) {
        keySeqRef.current = [];
        triggerSparks(true);
        playSfx("coin");
        setMood("heart", "PASTA MODE ACTIVATED! Carb boost +9000!", 3600);
        return;
      }
      if (wordTail.endsWith("brawl") || wordTail.endsWith("8bit")) {
        keySeqRef.current = [];
        triggerSparks(true);
        playSfx("happy");
        setMood("shades", "BRAWL MODE! 8-Bit retro laser shield armed!", 3600);
        return;
      }
      if (wordTail.endsWith("party") || wordTail.endsWith("gg")) {
        keySeqRef.current = [];
        triggerSparks(true);
        playSfx("happy");
        setMood("excited", "GG PARTY! Drop the confetti pixels!", 3600);
        return;
      }

      const now = performance.now();
      if (now < idleClickCooldownRef.current) return;

      if (e.key === "?" || e.key === "/") {
        idleClickCooldownRef.current = now + 7000;
        setMood("mischief", "Secrets: type 'pasta', '8bit', or poke me 5x!", 2900);
      } else if (
        (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "PageDown") &&
        Math.random() < 0.16
      ) {
        idleClickCooldownRef.current = now + 11000;
        setMood("shades", "Keyboard cruiser detected. Sleek.", 2000);
      }
    };

    const onFocusIn = (e: FocusEvent) => {
      if (powerRef.current !== "on") return;
      markActivity();
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName;
      if (tagName !== "INPUT" && tagName !== "TEXTAREA") return;
      const fieldName =
        target?.getAttribute("name") ||
        target?.getAttribute("placeholder") ||
        "";

      if (fieldName.toLowerCase().includes("email")) {
        setMood("curious", "Ooh, dropping an email address!", 2500);
      } else if (fieldName.toLowerCase().includes("message")) {
        setMood("happy", "Tell Hrishikesh something awesome!", 2600);
      } else {
        setMood("curious", "Form armed. Who goes there?", 2400);
      }
    };

    const onInput = (e: Event) => {
      if (powerRef.current !== "on") return;
      markActivity();
      const tagName = (e.target as HTMLElement | null)?.tagName;
      if (tagName !== "INPUT" && tagName !== "TEXTAREA") return;

      const el = e.target as HTMLInputElement | HTMLTextAreaElement;
      const len = el.value?.length ?? 0;
      rawX.set(-7 + ((len * 2) % 14));
      rawY.set(3);

      const now = performance.now();
      if (now > typeCooldownRef.current) {
        typeCooldownRef.current = now + 2600;
        const pick = pickDifferent(TYPING_QUIPS, lastCommentRef.current);
        setMood(pick.expr, pick.comment, 2300);
      }
    };

    const onScroll = () => {
      if (powerRef.current !== "on") return;
      markActivity();

      const now = performance.now();
      const acc = scrollAccumRef.current;
      const rawDelta = window.scrollY - acc.lastY;
      const delta = Math.abs(rawDelta);
      acc.lastY = window.scrollY;

      // Feature 5: One-time 100% Portfolio Speedrun Celebration at footer
      if (!speedrunDoneRef.current) {
        const docH = document.documentElement.scrollHeight;
        if (docH > 0 && window.scrollY + window.innerHeight >= docH - 48) {
          speedrunDoneRef.current = true;
          triggerSparks(true);
          playSfx("coin");
          setMood("super", "Portfolio speedrun: 100% complete! GG!", 3600);
        }
      }

      if (delta > 2) {
        const dir = rawDelta > 0 ? -1 : 1;
        rawSwerveY.set(
          Math.max(-36, Math.min(36, dir * Math.min(20, delta * 0.25)))
        );
        rawTilt.set(dir * -3.5);
      }

      if (now < navLockUntilRef.current) {
        acc.dy = 0;
        acc.start = now;
        return;
      }

      if (now - acc.start > 260) {
        acc.dy = delta;
        acc.start = now;
      } else {
        acc.dy += delta;
      }

      if (acc.dy > 2400 && now > scrollSprintCooldownRef.current) {
        scrollSprintCooldownRef.current = now + 7500;
        acc.dy = 0;
        const sprintPool: MoodReaction[] = [
          { expr: "turbo", comment: "WHOA—warp speed scrolling!" },
          { expr: "dizzy", comment: "Hold on, my pixels are dizzy!" },
          { expr: "shocked", comment: "Slow down, you zoomed past cool stuff!" },
        ];
        const pick = pickDifferent(sprintPool, lastCommentRef.current);
        setMood(pick.expr, pick.comment, 1800);
      }
    };

    // Feature 7: Contact Form Delivery Cheerleader listener
    const onContactDelivered = (e: Event) => {
      if (powerRef.current !== "on") return;
      const custom = e as CustomEvent<{ name?: string }>;
      const sender = custom.detail?.name;
      triggerSparks(true);
      playSfx("coin");
      setTimeout(() => playSfx("happy"), 150);
      setMood(
        "heart",
        sender
          ? `WOO! Message from ${sender} delivered to Discord!`
          : "Delivery confirmed! Hrishikesh's Discord just pinged!",
        4000
      );
    };

    // Listen for synthwave player toggle so 8-Bit reacts to music!
    const onMusicState = (e: Event) => {
      if (powerRef.current !== "on") return;
      const custom = e as CustomEvent<{ playing?: boolean; title?: string }>;
      if (custom.detail?.playing) {
        triggerSparks(false);
        setMood(
          "happy",
          custom.detail.title
            ? `Jamming to ${custom.detail.title}!`
            : "Synthwave radio engaged! Vibing in 8-bit!",
          2800
        );
      } else {
        setMood("smug", "Music off—back to serene dark-mode silence.", 2000);
      }
    };

    const onVisibilityChange = () => {
      if (powerRef.current !== "on") return;
      if (document.visibilityState === "hidden") {
        hiddenAtRef.current = performance.now();
      } else if (hiddenAtRef.current !== null) {
        const away = performance.now() - hiddenAtRef.current;
        hiddenAtRef.current = null;
        if (away > 4000) {
          markActivity();
          const welcomePool: MoodReaction[] = [
            { expr: "curious", comment: "Back already? Nobody touched my pixels." },
            { expr: "smug", comment: "Tab switched back—missed me?" },
            { expr: "happy", comment: "Welcome back, player 1!" },
          ];
          const pick = pickDifferent(welcomePool, lastCommentRef.current);
          setMood(pick.expr, pick.comment, 2600);
        }
      }
    };

    const sectionIds = Object.keys(SECTION_REACTIONS);
    const observer = new IntersectionObserver(
      (entries) => {
        if (powerRef.current !== "on" || deepSleepRef.current) return;
        const now = performance.now();
        if (now < sectionCooldownRef.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
            const id = entry.target.id;
            if (id && id !== lastSectionRef.current) {
              lastSectionRef.current = id;
              sectionCooldownRef.current = now + 6500;
              if (Math.random() < 0.72) {
                const pool = SECTION_REACTIONS[id];
                if (pool) {
                  const pick = pickDifferent(pool, lastCommentRef.current);
                  setMood(pick.expr, pick.comment, 2900);
                }
              }
            }
            break;
          }
        }
      },
      { threshold: [0.35] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", updateAsideCenter, { passive: true });
    window.addEventListener("ghost:contact-delivered", onContactDelivered);
    window.addEventListener("ghost:music-state", onMusicState);
    document.addEventListener("mouseleave", onPointerLeave);
    document.addEventListener("click", onDocumentClick);
    document.addEventListener("dblclick", onDoubleClick);
    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("mouseover", onMouseOver);
    document.addEventListener("mouseup", handleSelection);
    document.addEventListener("copy", onCopy);
    document.addEventListener("paste", onPaste);
    document.addEventListener("cut", onCut);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("input", onInput);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", updateAsideCenter);
      window.removeEventListener("ghost:contact-delivered", onContactDelivered);
      window.removeEventListener("ghost:music-state", onMusicState);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("dblclick", onDoubleClick);
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseup", handleSelection);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("paste", onPaste);
      document.removeEventListener("cut", onCut);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("input", onInput);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (moveRafId) cancelAnimationFrame(moveRafId);
      if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
      if (gazeTimerRef.current) clearTimeout(gazeTimerRef.current);
      if (selectTimerRef.current) clearTimeout(selectTimerRef.current);
      if (hoverFaceTimerRef.current) clearTimeout(hoverFaceTimerRef.current);
      if (partyTimerRef.current) clearTimeout(partyTimerRef.current);
    };
  }, [
    playSfx,
    rawSwerveX,
    rawSwerveY,
    rawTilt,
    rawX,
    rawY,
    setGhostState,
    setMood,
    triggerSparks,
  ]);

  const handleFaceEnter = () => {
    if (powerRef.current !== "on") return;
    if (hoverFaceTimerRef.current) clearTimeout(hoverFaceTimerRef.current);
    hoverFaceTimerRef.current = setTimeout(() => {
      const now = performance.now();
      if (
        now < hoverCueCooldownRef.current ||
        shadeRef.current ||
        powerRef.current !== "on"
      ) {
        return;
      }
      hoverCueCooldownRef.current = now + 9000;
      const pick = pickDifferent(HOVER_FACE_QUIPS, lastCommentRef.current);
      setMood(pick.expr, pick.comment, 2100);
    }, 520);
  };

  const handleFaceLeave = () => {
    if (hoverFaceTimerRef.current) clearTimeout(hoverFaceTimerRef.current);
  };

  const handleFaceTap = useCallback(() => {
    if (powerRef.current !== "on") return;
    if (hoverFaceTimerRef.current) clearTimeout(hoverFaceTimerRef.current);
    lastActivityRef.current = performance.now();
    deepSleepRef.current = false;

    if (shadeRef.current) {
      shadeRef.current = false;
      setGhostState({ shadeActive: false });
      pokeStreakRef.current = 0;
      playSfx("happy");
      const pick = pickDifferent(SHADE_LIFT_LINES, lastCommentRef.current);
      setMood(pick.expr, pick.comment, 2600);
      return;
    }

    const now = performance.now();
    if (now - lastPokeRef.current < 2600) {
      pokeStreakRef.current += 1;
    } else {
      pokeStreakRef.current = 1;
    }
    lastPokeRef.current = now;

    rawX.set(Math.random() < 0.5 ? -9 : 9);
    rawY.set(-6);
    rawTilt.set(Math.random() < 0.5 ? -8 : 8);
    setTimeout(() => {
      rawX.set(0);
      rawY.set(0);
      rawTilt.set(0);
    }, 380);

    const streak = pokeStreakRef.current;
    if (streak >= 5) {
      const pick = pickDifferent(POKE_OVERLOAD, lastCommentRef.current);
      if (pick.expr === "rage") {
        castDarkShade(pick);
      } else {
        playSfx("angry");
        setMood(pick.expr, pick.comment, 2600);
      }
    } else if (streak >= 3) {
      playSfx("angry");
      const pick = pickDifferent(POKE_ANNOYED, lastCommentRef.current);
      setMood(pick.expr, pick.comment, 2400);
    } else {
      playSfx("poke");
      const pick = pickDifferent(POKE_FRIENDLY, lastCommentRef.current);
      setMood(pick.expr, pick.comment, 2500);
    }
  }, [castDarkShade, playSfx, rawTilt, rawX, rawY, setGhostState, setMood]);

  useEffect(() => {
    registerTapCallback(handleFaceTap);
    return () => registerTapCallback(null);
  }, [handleFaceTap, registerTapCallback]);

  const isPartyActive = partyMode && powerState === "on";
  const color = isPartyActive ? "#fde047" : EXPR_COLOR[expr];

  const getBodyMotion = () => {
    if (powerState === "dying") {
      return {
        animate: {
          x: [0, -10, 11, -9, 9, -6, 6, 0],
          y: [0, 5, -6, 4, -5, 0],
          rotate: [0, -8, 9, -6, 7, 0],
        },
        transition: { duration: 0.42, repeat: Infinity, ease: "linear" as const },
      };
    }

    if (isPartyActive) {
      return {
        animate: {
          y: [0, -12, 0, -9, 0],
          rotate: [-5, 5, -5, 5, 0],
          scale: [1, 1.07, 1, 1.07, 1],
        },
        transition: { duration: 0.72, repeat: Infinity, ease: "easeInOut" as const },
      };
    }

    switch (expr) {
      case "happy":
      case "excited":
      case "heart":
      case "super":
        return {
          animate: { y: [0, -10, 0, -5, 0], rotate: [0, -3, 3, 0] },
          transition: { duration: 0.48, ease: "easeOut" as const },
        };
      case "angry":
      case "rage":
      case "glitch":
        return {
          animate: { x: [0, -4, 4, -3, 3, -2, 0], y: [0, -2, 2, 0] },
          transition: { duration: 0.36, ease: "easeOut" as const },
        };
      case "turbo":
      case "dizzy":
        return {
          animate: { x: [0, -3, 3, -3, 0], rotate: [0, -6, 6, -4, 0] },
          transition: { duration: 0.45, ease: "easeInOut" as const },
        };
      case "shocked":
        return {
          animate: { scale: [1, 1.14, 0.96, 1], y: [0, -6, 0] },
          transition: { duration: 0.32, ease: "easeOut" as const },
        };
      case "curious":
      case "suspicious":
        return {
          animate: { rotate: [0, -5, 2, 0], y: [0, -3, 0] },
          transition: { duration: 0.38, ease: "easeOut" as const },
        };
      case "mischief":
      case "wink":
        return {
          animate: { rotate: [0, 4, -3, 0], y: [0, -5, 0] },
          transition: { duration: 0.36, ease: "easeOut" as const },
        };
      case "shades":
      case "nerd":
        return {
          animate: { scale: [1, 1.05, 1], y: [0, -4, 0] },
          transition: { duration: 0.34, ease: "easeOut" as const },
        };
      case "sleepy":
        return {
          animate: { y: [0, 3, 0] },
          transition: {
            duration: 2.2,
            repeat: Infinity,
            ease: "easeInOut" as const,
          },
        };
      default:
        return {
          animate: { y: [0, -4, 0, -2, 0], x: [0, 1.5, 0, -1.5, 0] },
          transition: {
            duration: 3.4,
            repeat: Infinity,
            ease: "easeInOut" as const,
          },
        };
    }
  };

  const bodyMotion = getBodyMotion();

  return (
    <>
      {/* Full-Screen Dark Shade Takeover */}
      <AnimatePresence>
        {shadeActive && powerState === "on" && (
          <motion.div
            key="eightbit-dark-shade"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeInOut" }}
            className="fixed inset-0 z-[25] pointer-events-none"
            style={{
              background: `radial-gradient(circle at 90% 50%, ${color}1f 0%, rgba(4, 6, 12, 0.84) 36%, rgba(2, 3, 7, 0.94) 100%)`,
            }}
          >
            <div
              className="absolute inset-0 opacity-45"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(to bottom, transparent 0px, transparent 3px, rgba(0, 0, 0, 0.55) 3px, rgba(0, 0, 0, 0.55) 4px)",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Floating Ghost Companion on Wide Desktop Screens (min-[1400px]) */}
      <aside
        ref={areaRef}
        aria-label="Interactive 8-Bit Companion Face"
        className="fixed right-2.5 2xl:right-7 top-1/2 -translate-y-1/2 z-30 hidden min-[1400px]:flex flex-col items-end select-none pointer-events-none"
      >
        <motion.div
          style={{ x: swerveX, y: swerveY, rotate: swerveTilt }}
          className="flex flex-col items-end gap-2"
        >
          {/* Floating Pixel Speech Bubble */}
          <div className="min-h-[48px] flex items-end justify-end">
            <AnimatePresence mode="wait">
              {comment && (
                <motion.div
                  key={comment}
                  initial={{ opacity: 0, y: 8, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.94 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  style={{
                    borderColor: `${color}66`,
                    boxShadow: `0 6px 24px -6px ${color}33`,
                  }}
                  className="relative max-w-[156px] 2xl:max-w-[194px] rounded-xl border bg-[#0b101b]/95 px-2.5 2xl:px-3 py-2 text-[11px] font-mono leading-snug text-slate-100 backdrop-blur-md"
                >
                  <span
                    style={{ color }}
                    className="mr-1.5 font-bold uppercase tracking-wider text-[10px]"
                  >
                    8-BIT:
                  </span>
                  {comment}
                  <span
                    aria-hidden="true"
                    style={{ borderColor: `${color}66` }}
                    className="absolute -bottom-1.5 right-10 h-3 w-3 rotate-45 border-b border-r bg-[#0b101b]"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Pure Floating 8-Bit Pixel Eyes & Mouth with CRT Collapse + Pixel Spark Bursts */}
          <motion.button
            type="button"
            onClick={handleFaceTap}
            onMouseEnter={handleFaceEnter}
            onMouseLeave={handleFaceLeave}
            whileHover={powerState === "on" ? { scale: 1.08 } : undefined}
            whileTap={powerState === "on" ? { scale: 0.9 } : undefined}
            title={
              shadeActive
                ? "Click 8-Bit to dispel the Dark Shade!"
                : "Poke 8-Bit for random reactions!"
            }
            aria-label={`Floating 8-Bit pixel face showing ${expr} emotion. Click to interact.`}
            className="pointer-events-auto group relative flex items-center justify-center cursor-pointer focus:outline-none p-2"
          >
            {/* Celebration / Secret Pixel Spark Burst */}
            {sparkKey > 0 && (
              <div
                key={sparkKey}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                {SPARK_OFFSETS.map((sp, i) => (
                  <motion.span
                    key={i}
                    initial={{ x: 0, y: 0, scale: 0.6, opacity: 1 }}
                    animate={{
                      x: sp.dx,
                      y: sp.dy,
                      scale: [0.8, 1.35, 0],
                      opacity: [1, 1, 0],
                    }}
                    transition={{ duration: 0.85, ease: "easeOut" }}
                    style={{ backgroundColor: sp.color }}
                    className="absolute h-2 w-2"
                  />
                ))}
              </div>
            )}

            {/* Soft phosphor / Party aura */}
            <motion.div
              aria-hidden="true"
              animate={
                powerState === "dying"
                  ? { opacity: [0.8, 1, 0], scale: [1, 1.3, 0.2] }
                  : isPartyActive
                  ? {
                      scale: [1, 1.25, 1],
                      opacity: [0.85, 1, 0.85],
                    }
                  : { opacity: 1, scale: 1 }
              }
              transition={{
                duration: powerState === "dying" ? 1.15 : isPartyActive ? 0.6 : 0.3,
                repeat: isPartyActive ? Infinity : 0,
              }}
              style={{
                background: isPartyActive
                  ? "radial-gradient(circle at center, rgba(250,204,21,0.34), rgba(244,114,182,0.22) 45%, transparent 72%)"
                  : `radial-gradient(circle at center, ${color}${
                      shadeActive ? "38" : "24"
                    }, transparent 70%)`,
              }}
              className="pointer-events-none absolute -inset-5 rounded-full"
            />

            {/* CRT Shutdown / Warm-Up Envelope */}
            <div className="relative flex items-center justify-center">
              <motion.div
                animate={
                  powerState === "dying"
                    ? {
                        scaleY: [1, 1, 1.08, 0.045, 0.02, 0],
                        scaleX: [1, 1, 0.94, 1.52, 0.04, 0],
                        opacity: [1, 1, 1, 1, 1, 0],
                        filter: [
                          "brightness(1)",
                          "brightness(1.35) contrast(1.4)",
                          "brightness(1.8)",
                          "brightness(3.2)",
                          "brightness(4)",
                          "brightness(0)",
                        ],
                      }
                    : powerState === "booting"
                    ? {
                        scaleY: [0.02, 0.06, 1.04, 1],
                        scaleX: [0.05, 1.15, 0.98, 1],
                        opacity: [0, 1, 1, 1],
                        filter: [
                          "brightness(2.5)",
                          "brightness(1.5)",
                          "brightness(1)",
                          "brightness(1)",
                        ],
                      }
                    : {
                        scaleY: 1,
                        scaleX: 1,
                        opacity: 1,
                        filter: "brightness(1)",
                      }
                }
                transition={
                  powerState === "dying"
                    ? {
                        duration: 1.38,
                        times: [0, 0.48, 0.56, 0.76, 0.9, 1],
                        ease: "easeInOut",
                      }
                    : powerState === "booting"
                    ? {
                        duration: 0.4,
                        times: [0, 0.35, 0.75, 1],
                        ease: "easeOut",
                      }
                    : { duration: 0.2 }
                }
                className="origin-center"
              >
                <motion.div
                  animate={bodyMotion.animate}
                  transition={bodyMotion.transition}
                >
                  <GhostPixelFaceSvg
                    expr={expr}
                    blinking={blinking}
                    shadeActive={shadeActive}
                    pupilX={pupilX}
                    pupilY={pupilY}
                    clipPrefix="rail"
                    className="h-24 w-28 2xl:h-28 2xl:w-36"
                  />
                </motion.div>
              </motion.div>

              {powerState === "dying" && (
                <>
                  <motion.div
                    aria-hidden="true"
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={{
                      scaleX: [0, 0, 1.45, 0.06, 0],
                      opacity: [0, 0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 1.42,
                      times: [0, 0.54, 0.72, 0.88, 1],
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute h-[3px] w-44 rounded-full bg-white shadow-[0_0_24px_6px_rgba(255,255,255,0.95),0_0_42px_10px_rgba(34,211,238,0.8)]"
                  />
                  <motion.div
                    aria-hidden="true"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{
                      scale: [0, 0, 1.6, 0.85, 0],
                      opacity: [0, 0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 1.45,
                      times: [0, 0.82, 0.89, 0.94, 1],
                      ease: "easeOut",
                    }}
                    className="pointer-events-none absolute h-3 w-3 rounded-full bg-white shadow-[0_0_24px_8px_rgba(255,255,255,0.95)]"
                  />
                </>
              )}
            </div>
          </motion.button>
        </motion.div>
      </aside>
    </>
  );
}

export function SectionRail() {
  const { powerState, inGame } = useGhostMeta();
  if (powerState === "off" || inGame) return null;
  return <SectionRailActive />;
}
