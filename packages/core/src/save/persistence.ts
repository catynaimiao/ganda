import type { SaveData } from '../types.js';
import { SaveDataSchema } from '../schemas.js';

const SAVE_VERSION = 1;

export function createDefaultSaveData(): SaveData {
  return {
    version: SAVE_VERSION,
    pet: null,
    inventory: [
      { itemId: 'apple', quantity: 5 },
      { itemId: 'potion', quantity: 3 },
    ],
    gold: 100,
    stats: {
      battlesWon: 0,
      battlesLost: 0,
      totalPlayTime: 0,
    },
  };
}

export function validateSaveData(data: unknown): SaveData | null {
  const result = SaveDataSchema.safeParse(data);
  return result.success ? result.data : null;
}

export function serializeSaveData(data: SaveData): string {
  return JSON.stringify(data, null, 2);
}

export function deserializeSaveData(raw: string): SaveData | null {
  try {
    const parsed = JSON.parse(raw);
    return validateSaveData(parsed);
  } catch {
    return null;
  }
}
