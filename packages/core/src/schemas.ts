import { z } from 'zod';

export const ElementTypeSchema = z.enum(['Fire', 'Water', 'Grass', 'Electric', 'Normal']);

export const PetVitalsSchema = z.object({
  hunger: z.number().min(0).max(100),
  mood: z.number().min(0).max(100),
  hygiene: z.number().min(0).max(100),
  energy: z.number().min(0).max(100),
});

export const PetStatsSchema = z.object({
  hp: z.number().min(0),
  maxHp: z.number().min(1),
  attack: z.number().min(1),
  defense: z.number().min(1),
  speed: z.number().min(1),
});

export const PetStateSchema = z.object({
  id: z.string(),
  speciesId: z.string(),
  nickname: z.string().min(1).max(20),
  level: z.number().int().min(1).max(50),
  exp: z.number().min(0),
  elementType: ElementTypeSchema,
  stats: PetStatsSchema,
  vitals: PetVitalsSchema,
  evolution: z.object({
    stage: z.number().int().min(0),
    nextStageLevel: z.number().int(),
  }),
  lastTickAt: z.number(),
  createdAt: z.number(),
});

export const InventoryItemSchema = z.object({
  itemId: z.string(),
  quantity: z.number().int().min(0),
});

export const SaveDataSchema = z.object({
  version: z.number().int(),
  pet: PetStateSchema.nullable(),
  inventory: z.array(InventoryItemSchema),
  gold: z.number().min(0),
  stats: z.object({
    battlesWon: z.number().int().min(0),
    battlesLost: z.number().int().min(0),
    totalPlayTime: z.number().min(0),
  }),
});

export const BattleActionSchema = z.object({
  type: z.enum(['attack', 'defend', 'item', 'flee']),
  moveIndex: z.number().int().optional(),
  itemId: z.string().optional(),
});
