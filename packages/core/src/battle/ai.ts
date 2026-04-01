import type { BattleAction, BattlePet } from '../types.js';

/**
 * Simple enemy AI: picks the highest-power move that has PP remaining.
 * Falls back to random if equal power, or defends if low HP.
 */
export function enemyAI(enemy: BattlePet, player: BattlePet): BattleAction {
  // If HP < 20%, 30% chance to defend
  if (enemy.currentHp / enemy.maxHp < 0.2 && Math.random() < 0.3) {
    return { type: 'defend' };
  }

  // Pick moves with remaining PP
  const available = enemy.moves
    .map((m, i) => ({ move: m, index: i }))
    .filter((m) => m.move.currentPp > 0);

  if (available.length === 0) {
    return { type: 'defend' };
  }

  // Sort by power descending, with some randomness
  available.sort((a, b) => {
    const diff = b.move.power - a.move.power;
    if (diff !== 0) return diff;
    return Math.random() - 0.5;
  });

  // 40% chance to pick the strongest, otherwise random
  const pick = Math.random() < 0.4
    ? available[0]
    : available[Math.floor(Math.random() * available.length)];

  return { type: 'attack', moveIndex: pick.index };
}
