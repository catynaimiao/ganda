import type { BattleState, BattlePet, BattleAction, BattleMove, PetState } from '../types.js';
import { calculateDamage, determineTurnOrder, getEffectivenessText } from '../formulas.js';
import { FLEE_BASE_CHANCE, BATTLE_BASE_EXP } from '../constants.js';
import { getAvailableMoves } from '../pet/pet.js';
import { SPECIES } from '../pet/species.js';
import { getMoveById } from './moves.js';

/**
 * Create a BattlePet from a PetState.
 */
export function petToBattlePet(pet: PetState): BattlePet {
  return {
    speciesId: pet.speciesId,
    name: pet.nickname,
    level: pet.level,
    currentHp: pet.stats.hp,
    maxHp: pet.stats.maxHp,
    attack: pet.stats.attack,
    defense: pet.stats.defense,
    speed: pet.stats.speed,
    elementType: pet.elementType,
    moves: getAvailableMoves(pet),
    isDefending: false,
  };
}

/**
 * Generate a random wild enemy around a given level.
 */
export function generateWildEnemy(level: number): BattlePet {
  const species = SPECIES[Math.floor(Math.random() * SPECIES.length)];
  const lvl = Math.max(1, level + Math.floor(Math.random() * 5) - 2);
  const mult = 1 + lvl * 0.08;

  const moves: BattleMove[] = species.moves_learn
    .filter((ml) => ml.level <= lvl)
    .slice(-4)
    .map((ml) => {
      const moveDef = getMoveById(ml.moveId);
      return moveDef ? { ...moveDef, currentPp: moveDef.pp } : null;
    })
    .filter((m): m is BattleMove => m !== null);

  if (moves.length === 0) {
    moves.push({
      id: 'tackle',
      name: '撞击',
      type: 'Normal',
      power: 40,
      accuracy: 100,
      pp: 35,
      currentPp: 35,
    });
  }

  return {
    speciesId: species.id,
    name: species.name,
    level: lvl,
    currentHp: Math.floor(species.base_stats.hp * mult),
    maxHp: Math.floor(species.base_stats.hp * mult),
    attack: Math.floor(species.base_stats.attack * mult),
    defense: Math.floor(species.base_stats.defense * mult),
    speed: Math.floor(species.base_stats.speed * mult),
    elementType: species.type,
    moves,
    isDefending: false,
  };
}

/**
 * Initialize a new battle state.
 */
export function initBattle(playerPet: PetState, enemyLevel?: number): BattleState {
  const player = petToBattlePet(playerPet);
  const enemy = generateWildEnemy(enemyLevel ?? playerPet.level);

  return {
    playerPet: player,
    enemyPet: enemy,
    turn: 1,
    phase: 'select',
    log: [`野生的 ${enemy.name} Lv.${enemy.level} 出现了！`],
    isOver: false,
    winner: null,
  };
}

/**
 * Execute one turn of battle. Pure function.
 */
export function executeTurn(
  state: BattleState,
  playerAction: BattleAction,
  enemyAction: BattleAction,
): BattleState {
  const newState: BattleState = {
    ...state,
    playerPet: { ...state.playerPet, isDefending: false },
    enemyPet: { ...state.enemyPet, isDefending: false },
    log: [...state.log],
    turn: state.turn + 1,
  };

  // Handle flee
  if (playerAction.type === 'flee') {
    const fleeChance = FLEE_BASE_CHANCE + (state.playerPet.speed - state.enemyPet.speed) * 0.01;
    if (Math.random() < Math.max(0.1, Math.min(0.9, fleeChance))) {
      newState.log.push('成功逃跑了！');
      newState.isOver = true;
      newState.winner = 'fled';
      newState.phase = 'result';
      return newState;
    }
    newState.log.push('逃跑失败！');
  }

  // Determine order
  const playerFirst = state.playerPet.speed >= state.enemyPet.speed
    ? (state.playerPet.speed > state.enemyPet.speed || Math.random() > 0.5)
    : false;

  const actions: Array<{ who: 'player' | 'enemy'; action: BattleAction }> = playerFirst
    ? [
        { who: 'player', action: playerAction },
        { who: 'enemy', action: enemyAction },
      ]
    : [
        { who: 'enemy', action: enemyAction },
        { who: 'player', action: playerAction },
      ];

  for (const { who, action } of actions) {
    if (newState.isOver) break;

    const attacker = who === 'player' ? newState.playerPet : newState.enemyPet;
    const defender = who === 'player' ? newState.enemyPet : newState.playerPet;
    const attackerName = who === 'player' ? newState.playerPet.name : newState.enemyPet.name;

    if (action.type === 'defend') {
      attacker.isDefending = true;
      newState.log.push(`${attackerName} 采取了防御姿态！`);
      continue;
    }

    if (action.type === 'flee') continue; // Already handled above

    if (action.type === 'attack' && action.moveIndex !== undefined) {
      const move = attacker.moves[action.moveIndex];
      if (!move || move.currentPp <= 0) {
        newState.log.push(`${attackerName} 没有可用的技能！`);
        continue;
      }

      // Deduct PP
      move.currentPp -= 1;

      // Accuracy check
      if (Math.random() * 100 > move.accuracy) {
        newState.log.push(`${attackerName} 使用了 ${move.name}，但是没有命中！`);
        continue;
      }

      const { damage, modifier } = calculateDamage(attacker, defender, move);
      defender.currentHp = Math.max(0, defender.currentHp - damage);

      newState.log.push(`${attackerName} 使用了 ${move.name}！`);
      newState.log.push(`造成了 ${damage} 点伤害！`);

      const effectText = getEffectivenessText(modifier);
      if (effectText) newState.log.push(effectText);

      if (defender.currentHp <= 0) {
        const defenderName = who === 'player' ? newState.enemyPet.name : newState.playerPet.name;
        newState.log.push(`${defenderName} 倒下了！`);
        newState.isOver = true;
        newState.winner = who === 'player' ? 'player' : 'enemy';
        newState.phase = 'result';
      }
    }
  }

  return newState;
}

/**
 * Calculate EXP reward from a battle.
 */
export function calculateBattleReward(enemyLevel: number, playerLevel: number): number {
  const levelDiff = enemyLevel - playerLevel;
  const multiplier = Math.max(0.5, 1 + levelDiff * 0.1);
  return Math.floor(BATTLE_BASE_EXP * multiplier);
}
