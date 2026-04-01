// ─── Element Types ───
export type ElementType = 'Fire' | 'Water' | 'Grass' | 'Electric' | 'Normal';

// ─── Pet Stats ───
export interface PetStats {
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
}

// ─── Pet Vitals (decay over time, 0-100) ───
export interface PetVitals {
  hunger: number;
  mood: number;
  hygiene: number;
  energy: number;
}

// ─── Pet Evolution Info ───
export interface EvolutionInfo {
  stage: number;
  nextStageLevel: number;
}

// ─── Pet State ───
export interface PetState {
  id: string;
  speciesId: string;
  nickname: string;
  level: number;
  exp: number;
  elementType: ElementType;
  stats: PetStats;
  vitals: PetVitals;
  evolution: EvolutionInfo;
  lastTickAt: number;
  createdAt: number;
}

// ─── Species Definition ───
export interface MoveLearnable {
  level: number;
  moveId: string;
}

export interface SpeciesDefinition {
  id: string;
  name: string;
  type: ElementType;
  description: string;
  base_stats: { hp: number; attack: number; defense: number; speed: number };
  moves_learn: MoveLearnable[];
  evolution_level: number;
}

// ─── Move ───
export interface MoveDefinition {
  id: string;
  name: string;
  type: ElementType;
  power: number;
  accuracy: number;
  pp: number;
}

export interface BattleMove extends MoveDefinition {
  currentPp: number;
}

// ─── Battle Types ───
export type BattlePhase = 'select' | 'execute' | 'result';

export interface BattlePet {
  speciesId: string;
  name: string;
  level: number;
  currentHp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  elementType: ElementType;
  moves: BattleMove[];
  isDefending: boolean;
}

export type BattleActionType = 'attack' | 'defend' | 'item' | 'flee';

export interface BattleAction {
  type: BattleActionType;
  moveIndex?: number;
  itemId?: string;
}

export interface BattleState {
  playerPet: BattlePet;
  enemyPet: BattlePet;
  turn: number;
  phase: BattlePhase;
  log: string[];
  isOver: boolean;
  winner: 'player' | 'enemy' | 'fled' | null;
}

// ─── Inventory ───
export type ItemType = 'food' | 'care' | 'battle';

export interface ItemEffect {
  hunger?: number;
  mood?: number;
  hygiene?: number;
  energy?: number;
  heal_hp?: number;
}

export interface ItemDefinition {
  id: string;
  name: string;
  type: ItemType;
  effect: ItemEffect;
  price: number;
}

export interface InventoryItem {
  itemId: string;
  quantity: number;
}

// ─── Game Log ───
export interface LogEntry {
  message: string;
  timestamp: number;
}

// ─── Scene Types ───
export type SceneType = 'menu' | 'home' | 'battle' | 'shop' | 'explore';

// ─── Save Data ───
export interface SaveData {
  version: number;
  pet: PetState | null;
  inventory: InventoryItem[];
  gold: number;
  stats: {
    battlesWon: number;
    battlesLost: number;
    totalPlayTime: number;
  };
}

// ─── Evolution Chain ───
export interface EvolutionStage {
  stage: number;
  speciesId: string;
  requiredLevel: number;
  spriteSet: string;
  statMultiplier: number;
}

export interface EvolutionChain {
  speciesId: string;
  stages: EvolutionStage[];
}

// ─── Sprite Data ───
export interface SpriteData {
  name: string;
  width: number;
  height: number;
  pixels: [number, number][];
}

export type SpriteFrames = Record<string, SpriteData[]>;
