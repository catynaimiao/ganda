import type { ElementType } from './types.js';

// ─── Vitals Decay Rates (per minute) ───
export const DECAY_RATES = {
  hunger: 0.5,
  mood: 0.2,
  hygiene: 0.15,
  energy_recovery: 0.1,
} as const;

// ─── Vitals Thresholds ───
export const THRESHOLDS = {
  hunger_mood_accelerate: 30,   // hunger < 30 → mood decay x2
  energy_recovery_min_hunger: 50, // hunger > 50 → energy recovers
} as const;

// ─── Experience Curve ───
export const EXP_BASE = 50;
export const EXP_EXPONENT = 1.5;
export const MAX_LEVEL = 50;

// ─── Battle Constants ───
export const DAMAGE_RANDOM_MIN = 0.85;
export const DAMAGE_RANDOM_MAX = 1.0;
export const MIN_DAMAGE = 1;
export const FLEE_BASE_CHANCE = 0.5;

// ─── Type Chart ───
export const TYPE_CHART: Record<ElementType, Record<ElementType, number>> = {
  Fire:     { Fire: 0.5, Water: 0.5, Grass: 2.0, Electric: 1.0, Normal: 1.0 },
  Water:    { Fire: 2.0, Water: 0.5, Grass: 0.5, Electric: 0.5, Normal: 1.0 },
  Grass:    { Fire: 0.5, Water: 2.0, Grass: 0.5, Electric: 1.0, Normal: 1.0 },
  Electric: { Fire: 1.0, Water: 2.0, Grass: 0.5, Electric: 0.5, Normal: 1.0 },
  Normal:   { Fire: 1.0, Water: 1.0, Grass: 1.0, Electric: 1.0, Normal: 1.0 },
};

// ─── UI Constants ───
export const MIN_COLS = 60;
export const MIN_ROWS = 24;
export const TICK_INTERVAL_MS = 60_000;

// ─── Initial Gold ───
export const INITIAL_GOLD = 100;

// ─── Battle EXP Reward ───
export const BATTLE_BASE_EXP = 30;

// ─── Explore Encounter Rate ───
export const ENCOUNTER_RATE = 0.4;
export const ITEM_FIND_RATE = 0.3;
