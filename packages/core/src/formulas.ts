import {
  EXP_BASE,
  EXP_EXPONENT,
  DAMAGE_RANDOM_MIN,
  DAMAGE_RANDOM_MAX,
  MIN_DAMAGE,
  TYPE_CHART,
  DECAY_RATES,
  THRESHOLDS,
} from './constants.js';
import type { BattlePet, BattleMove, ElementType, PetVitals } from './types.js';

/**
 * Total EXP required to reach level L.
 * Exp_total(L) = 50 × L^1.5
 */
export function expForLevel(level: number): number {
  return Math.floor(EXP_BASE * Math.pow(level, EXP_EXPONENT));
}

/**
 * EXP needed to go from current level to next level.
 */
export function expToNextLevel(level: number): number {
  return expForLevel(level + 1) - expForLevel(level);
}

/**
 * Calculate battle damage.
 */
export function calculateDamage(
  attacker: BattlePet,
  defender: BattlePet,
  move: BattleMove,
): { damage: number; modifier: number } {
  const modifier = TYPE_CHART[move.type][defender.elementType];
  const defMultiplier = defender.isDefending ? 2.0 : 1.0;
  const randomK = DAMAGE_RANDOM_MIN + Math.random() * (DAMAGE_RANDOM_MAX - DAMAGE_RANDOM_MIN);

  const damage = Math.max(
    MIN_DAMAGE,
    Math.floor(
      (attacker.attack / (defender.defense * defMultiplier)) *
        move.power *
        modifier *
        randomK,
    ),
  );

  return { damage, modifier };
}

/**
 * Determine turn order by speed. Random tiebreak.
 */
export function determineTurnOrder<T extends { speed: number }>(a: T, b: T): [T, T] {
  if (a.speed !== b.speed) {
    return a.speed > b.speed ? [a, b] : [b, a];
  }
  return Math.random() > 0.5 ? [a, b] : [b, a];
}

/**
 * Apply time-based vitals decay.
 * @param vitals Current vitals
 * @param elapsedMinutes Elapsed time in minutes
 * @returns Updated vitals
 */
export function applyVitalsDecay(vitals: PetVitals, elapsedMinutes: number): PetVitals {
  const hunger = Math.max(0, vitals.hunger - DECAY_RATES.hunger * elapsedMinutes);

  const moodDecay = hunger < THRESHOLDS.hunger_mood_accelerate
    ? DECAY_RATES.mood * 2
    : DECAY_RATES.mood;
  const mood = Math.max(0, vitals.mood - moodDecay * elapsedMinutes);

  const hygiene = Math.max(0, vitals.hygiene - DECAY_RATES.hygiene * elapsedMinutes);

  let energy = vitals.energy;
  if (hunger > THRESHOLDS.energy_recovery_min_hunger) {
    energy = Math.min(100, energy + DECAY_RATES.energy_recovery * elapsedMinutes);
  }

  return { hunger, mood, hygiene, energy };
}

/**
 * Calculate level-up stat growth.
 */
export function calculateStatGrowth(baseStat: number, level: number): number {
  return Math.floor(baseStat * (1 + level * 0.08));
}

/**
 * Type effectiveness description text.
 */
export function getEffectivenessText(modifier: number): string {
  if (modifier >= 2.0) return '效果拔群！';
  if (modifier <= 0.5) return '效果不太好...';
  return '';
}
