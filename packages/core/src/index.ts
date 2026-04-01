// @ganda/core — Shared game logic (zero UI dependency)

// Types
export type {
  ElementType,
  PetState,
  PetStats,
  PetVitals,
  EvolutionInfo,
  SpeciesDefinition,
  MoveLearnable,
  MoveDefinition,
  BattleMove,
  BattlePet,
  BattlePhase,
  BattleAction,
  BattleActionType,
  BattleState,
  ItemType,
  ItemEffect,
  ItemDefinition,
  InventoryItem,
  LogEntry,
  SceneType,
  SaveData,
  EvolutionStage,
  EvolutionChain,
  SpriteData,
  SpriteFrames,
} from './types.js';

// Constants
export {
  DECAY_RATES,
  THRESHOLDS,
  EXP_BASE,
  EXP_EXPONENT,
  MAX_LEVEL,
  DAMAGE_RANDOM_MIN,
  DAMAGE_RANDOM_MAX,
  MIN_DAMAGE,
  FLEE_BASE_CHANCE,
  TYPE_CHART,
  MIN_COLS,
  MIN_ROWS,
  TICK_INTERVAL_MS,
  INITIAL_GOLD,
  BATTLE_BASE_EXP,
  ENCOUNTER_RATE,
  ITEM_FIND_RATE,
} from './constants.js';

// Formulas
export {
  expForLevel,
  expToNextLevel,
  calculateDamage,
  determineTurnOrder,
  applyVitalsDecay,
  calculateStatGrowth,
  getEffectivenessText,
} from './formulas.js';

// Schemas
export {
  ElementTypeSchema,
  PetVitalsSchema,
  PetStatsSchema,
  PetStateSchema,
  InventoryItemSchema,
  SaveDataSchema,
  BattleActionSchema,
} from './schemas.js';

// Pet
export { createPet, getAvailableMoves, addExperience } from './pet/pet.js';
export { SPECIES, getSpeciesById, getAllSpecies } from './pet/species.js';
export { EVOLUTION_CHAINS, findEvolutionChain, checkEvolution } from './pet/evolution.js';

// Battle
export { MOVES, getMoveById } from './battle/moves.js';
export {
  petToBattlePet,
  initBattle,
  executeTurn,
  calculateBattleReward,
} from './battle/battle-engine.js';
export { enemyAI } from './battle/ai.js';

// Inventory
export { ITEMS, getItemById, applyItemEffect, useItem, buyItem } from './inventory/items.js';

// Save
export {
  createDefaultSaveData,
  validateSaveData,
  serializeSaveData,
  deserializeSaveData,
} from './save/persistence.js';
