import type { PetState, SpeciesDefinition, BattleMove, MoveDefinition } from '../types.js';
import { INITIAL_GOLD } from '../constants.js';
import { expForLevel, expToNextLevel, calculateStatGrowth } from '../formulas.js';
import { getSpeciesById } from './species.js';
import { checkEvolution, findEvolutionChain } from './evolution.js';
import { MOVES, getMoveById } from '../battle/moves.js';

/**
 * Create a new pet from a species definition.
 */
export function createPet(speciesId: string, nickname: string): PetState {
  const species = getSpeciesById(speciesId);
  if (!species) throw new Error(`Unknown species: ${speciesId}`);

  const now = Date.now();
  const base = species.base_stats;

  return {
    id: crypto.randomUUID(),
    speciesId,
    nickname,
    level: 1,
    exp: 0,
    elementType: species.type,
    stats: {
      hp: base.hp,
      maxHp: base.hp,
      attack: base.attack,
      defense: base.defense,
      speed: base.speed,
    },
    vitals: {
      hunger: 80,
      mood: 80,
      hygiene: 80,
      energy: 100,
    },
    evolution: {
      stage: 0,
      nextStageLevel: species.evolution_level,
    },
    lastTickAt: now,
    createdAt: now,
  };
}

/**
 * Get the moves a pet currently knows based on its level.
 */
export function getAvailableMoves(pet: PetState): BattleMove[] {
  const species = getSpeciesById(pet.speciesId);
  if (!species) return [];

  const learnedMoveIds = species.moves_learn
    .filter((ml) => ml.level <= pet.level)
    .map((ml) => ml.moveId)
    .slice(-4); // Only keep last 4 moves

  return learnedMoveIds
    .map((id) => {
      const move = getMoveById(id);
      if (!move) return null;
      return { ...move, currentPp: move.pp };
    })
    .filter((m): m is BattleMove => m !== null);
}

/**
 * Add experience and handle level ups. Returns messages.
 */
export function addExperience(pet: PetState, amount: number): { pet: PetState; messages: string[] } {
  const messages: string[] = [];
  let p = { ...pet, exp: pet.exp + amount };
  messages.push(`获得了 ${amount} 点经验值！`);

  while (p.level < 50) {
    const needed = expToNextLevel(p.level);
    const currentLevelExp = p.exp - expForLevel(p.level);
    if (currentLevelExp < needed) break;

    p.level += 1;
    messages.push(`${p.nickname} 升级到了 Lv.${p.level}！`);

    // Recalculate stats
    const species = getSpeciesById(p.speciesId);
    if (species) {
      const chain = findEvolutionChain(p.speciesId);
      const currentStage = chain?.stages.find((s) => s.speciesId === p.speciesId);
      const multiplier = currentStage?.statMultiplier ?? 1.0;

      p.stats = {
        ...p.stats,
        maxHp: Math.floor(calculateStatGrowth(species.base_stats.hp, p.level) * multiplier),
        attack: Math.floor(calculateStatGrowth(species.base_stats.attack, p.level) * multiplier),
        defense: Math.floor(calculateStatGrowth(species.base_stats.defense, p.level) * multiplier),
        speed: Math.floor(calculateStatGrowth(species.base_stats.speed, p.level) * multiplier),
      };
      // Heal to max on level up
      p.stats.hp = p.stats.maxHp;
    }

    // Check for new moves
    if (species) {
      const newMoves = species.moves_learn.filter((ml) => ml.level === p.level);
      for (const nm of newMoves) {
        const move = getMoveById(nm.moveId);
        if (move) {
          messages.push(`${p.nickname} 学会了 ${move.name}！`);
        }
      }
    }

    // Check evolution
    const evo = checkEvolution(p);
    if (evo) {
      messages.push(`什么？${p.nickname} 正在进化...`);
      p.speciesId = evo.speciesId;
      p.evolution = {
        stage: evo.stage,
        nextStageLevel: evo.requiredLevel,
      };
      // Apply evolution stat multiplier
      if (species) {
        p.stats = {
          ...p.stats,
          maxHp: Math.floor(calculateStatGrowth(species.base_stats.hp, p.level) * evo.statMultiplier),
          attack: Math.floor(calculateStatGrowth(species.base_stats.attack, p.level) * evo.statMultiplier),
          defense: Math.floor(calculateStatGrowth(species.base_stats.defense, p.level) * evo.statMultiplier),
          speed: Math.floor(calculateStatGrowth(species.base_stats.speed, p.level) * evo.statMultiplier),
        };
        p.stats.hp = p.stats.maxHp;
      }
      messages.push(`恭喜！${p.nickname} 进化成功！`);
    }
  }

  return { pet: p, messages };
}
