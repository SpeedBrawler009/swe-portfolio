/**
 * Hollow Knight: Path of Pain — Modular Level Map Definition
 *
 * Faithful 2D rendition of the 4 interconnected White Palace sub-areas:
 *   - Section 1: Pale Gate (Breakable Seal) & Intro Saw/Wingmould Pogo
 *   - Section 2: Crystal Heart Corridor, Vertical Chimney & Shortcut Lever
 *   - Section 3: Retractable Spear Chambers & Wingmould Pogo Chains
 *   - Section 4: Final Saw Gauntlet, Drop Chute, 2 Kingsmoulds & Seal of Binding
 */

export interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  wallClimbable?: boolean;
}

export interface ThornZone {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RetractableSpike {
  x: number;
  y: number;
  w: number;
  h: number;
  phaseOffset: number;
  period: number;
}

export interface Buzzsaw {
  id: number;
  cx: number;
  cy: number;
  r: number;
  x1?: number;
  x2?: number;
  y1?: number;
  y2?: number;
  speed?: number;
  phase?: number;
}

export interface WingsmouldSpawn {
  id: number;
  baseX: number;
  baseY: number;
  r: number;
  phase: number;
}

export interface SoulTotem {
  id: number;
  x: number;
  y: number;
}

export interface Checkpoint {
  id: number;
  x: number;
  y: number;
  sectionLabel: string;
}

export interface HintTablet {
  x: number;
  y: number;
  title: string;
  sub: string;
}

export const WORLD_W = 7520;
export const WORLD_H = 760;
export const VIEW_W = 900;
export const VIEW_H = 560;

export const INITIAL_SEAL_WALL = {
  x: 190,
  y: 390,
  w: 24,
  h: 130,
  hp: 2,
};

/**
 * Shortcut Lever inside Section 2: striking it with the Nail permanently raises
 * a safe ivory bypass bridge over the early Crystal Dash chasm.
 */
export const SHORTCUT_LEVER = {
  x: 2860,
  y: 170,
  bridge: { x: 1730, y: 455, w: 660, h: 24 } satisfies Platform,
};

export const ARENA_CONFIG = {
  triggerX: 6640,
  triggerY: 490,
  leftGate: { x: 6560, y: 465, w: 18, h: 135 } satisfies Platform,
  rightGate: { x: 7180, y: 170, w: 18, h: 430 } satisfies Platform,
  minX: 6582,
  maxX: 7138,
  kingsmoulds: [
    { id: 901, x: 6820, y: 548 },
    { id: 902, x: 7020, y: 548 },
  ],
  shrineX: 7350,
  shrineFloorY: 600,
};

export const PLATFORMS: Platform[] = [
  // ==================== SECTION 1: Pale Gate & Opening Saws ====================
  { x: 0, y: 520, w: 340, h: 240 },
  { x: 190, y: 0, w: 24, h: 390 }, // Upper archway above breakable seal
  { x: 430, y: 410, w: 38, h: 150, wallClimbable: true },
  { x: 540, y: 440, w: 120, h: 26 },
  { x: 1065, y: 420, w: 115, h: 26 },
  // Sanctuary 1 (Soul Totem 1)
  { x: 1380, y: 430, w: 220, h: 330 },

  // ==================== SECTION 2: Crystal Heart & Ivory Chimney ====================
  // Overhead beam creating classic Crystal Heart tunnel headroom
  { x: 1700, y: 120, w: 690, h: 195 },
  // Landing perch before the climb
  { x: 2510, y: 455, w: 165, h: 28 },
  // Vertical Ivory Chimney walls (Mantis Claw ascent, right wall flush with exit ledge)
  { x: 2530, y: 150, w: 30, h: 220, wallClimbable: true },
  { x: 2720, y: 170, w: 30, h: 230, wallClimbable: true },
  // Top chimney exit + Shortcut Lever platform
  { x: 2750, y: 170, w: 185, h: 28 },
  // Sanctuary 2 (Soul Totem 2)
  { x: 3440, y: 410, w: 220, h: 350 },

  // ==================== SECTION 3: Retractable Spears & Pogo Chains ====================
  { x: 3790, y: 395, w: 250, h: 28 },
  { x: 4725, y: 380, w: 220, h: 28 },
  // Sanctuary 3 (Soul Totem 3)
  { x: 5220, y: 400, w: 240, h: 360 },

  // ==================== SECTION 4: Final Stretch, Drop & Kingsmould Pit ====================
  { x: 5960, y: 390, w: 110, h: 28 },
  { x: 6100, y: 120, w: 320, h: 165 }, // Overhead tunnel beam
  // Final Drop Chute guiding cleanly over the lip down to Kingsmould Arena
  { x: 6540, y: 360, w: 40, h: 115 },
  { x: 6760, y: 0, w: 40, h: 470 },
  // Boss Chamber + Seal of Binding Shrine
  { x: 6560, y: 600, w: 960, h: 160 },
  { x: 6760, y: 0, w: 760, h: 170 },
];

export const THORNS: ThornZone[] = [
  { x: 340, y: 640, w: 1040, h: 120 }, // Sec 1 bottom thorns
  { x: 1600, y: 650, w: 1840, h: 110 }, // Sec 2 bottom thorns
  { x: 3660, y: 650, w: 1560, h: 110 }, // Sec 3 bottom thorns
  { x: 5460, y: 650, w: 1100, h: 110 }, // Sec 4 bottom thorns
];

export const RETRACTABLE_SPIKES: RetractableSpike[] = [
  { x: 3845, y: 381, w: 140, h: 14, phaseOffset: 0, period: 3.0 },
  { x: 4770, y: 366, w: 130, h: 14, phaseOffset: 1.4, period: 2.9 },
];

export const BUZZSAWS: Buzzsaw[] = [
  // Section 1
  { id: 1, cx: 745, cy: 425, r: 26 },
  { id: 2, cx: 935, cy: 405, r: 24, x1: 875, x2: 995, speed: 1.25, phase: 0 },

  // Section 2
  { id: 3, cx: 2435, cy: 365, r: 24, y1: 270, y2: 390, speed: 1.4, phase: 0 },
  { id: 4, cx: 2435, cy: 485, r: 22 },
  { id: 5, cx: 2635, cy: 265, r: 19, x1: 2595, x2: 2685, speed: 1.35, phase: 0.4 },
  { id: 6, cx: 3255, cy: 335, r: 24, x1: 3190, x2: 3320, speed: 1.45, phase: 0.8 },

  // Section 3
  { id: 7, cx: 4175, cy: 375, r: 25 },
  { id: 8, cx: 4370, cy: 360, r: 24, x1: 4290, x2: 4445, speed: 1.5, phase: 0.5 },
  { id: 9, cx: 5065, cy: 345, r: 24, y1: 270, y2: 415, speed: 1.5, phase: 0.2 },

  // Section 4
  { id: 10, cx: 5580, cy: 385, r: 25 },
  { id: 11, cx: 5785, cy: 365, r: 24, x1: 5710, x2: 5860, speed: 1.65, phase: 0.9 },
  { id: 12, cx: 6430, cy: 350, r: 24, y1: 280, y2: 410, speed: 1.55, phase: 0 },
];

export const INITIAL_WINGSMOULDS: WingsmouldSpawn[] = [
  { id: 101, baseX: 1275, baseY: 385, r: 17, phase: 0 },
  { id: 102, baseX: 2335, baseY: 420, r: 17, phase: 0.6 },
  { id: 103, baseX: 3075, baseY: 245, r: 16, phase: 1.1 },
  { id: 104, baseX: 3915, baseY: 285, r: 16, phase: 0.3 },
  { id: 105, baseX: 4580, baseY: 335, r: 17, phase: 1.7 },
  { id: 106, baseX: 6260, baseY: 360, r: 17, phase: 0.4 },
];

export const SOUL_TOTEMS: SoulTotem[] = [
  { id: 1, x: 1545, y: 430 },
  { id: 2, x: 3600, y: 410 },
  { id: 3, x: 5395, y: 400 },
];

export const CHECKPOINTS: Checkpoint[] = [
  { id: 1, x: 65, y: 520, sectionLabel: "Sec I • Pale Gate" },
  { id: 2, x: 1435, y: 430, sectionLabel: "Sec II • Crystal Chasm" },
  { id: 3, x: 3495, y: 410, sectionLabel: "Sec III • Spear Chains" },
  { id: 4, x: 5280, y: 400, sectionLabel: "Sec IV • Final Drop" },
];

export const HINT_TABLETS: HintTablet[] = [
  { x: 105, y: 468, title: "BREAK SEAL", sub: "Attack (X) or Great Slash" },
  { x: 455, y: 360, title: "MANTIS CLAW", sub: "Jump off walls (Z)" },
  { x: 745, y: 315, title: "NAIL POGO", sub: "Hold ↓ + X on saws" },
  { x: 1530, y: 350, title: "CRYSTAL HEART", sub: "Hold S to launch • Z/S Cancel" },
  { x: 2860, y: 118, title: "SHORTCUT LEVER", sub: "Strike (X) to raise bridge" },
  { x: 5340, y: 325, title: "FINAL TRIAL", sub: "Focus Heal (A) before drop" },
  { x: 6890, y: 340, title: "KINGSMOULDS", sub: "Descending Dark (↓+A) / Spells" },
];
