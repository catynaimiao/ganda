import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import {
  type PetState,
  type InventoryItem,
  type LogEntry,
  type ItemDefinition,
  createPet,
  applyItemEffect,
  useItem as coreUseItem,
  buyItem as coreBuyItem,
  addExperience,
  applyVitalsDecay,
  getItemById,
  INITIAL_GOLD,
  createDefaultSaveData,
} from '@ganda/core';
import { mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

function getSaveDir(): string {
  return join(homedir(), '.ganda');
}

interface GameState {
  pet: PetState | null;
  inventory: InventoryItem[];
  gold: number;
  gameLog: LogEntry[];
  battlesWon: number;
  battlesLost: number;

  // Actions
  initPet: (speciesId: string, nickname: string) => void;
  feedPet: (itemId: string) => void;
  useItemOnPet: (itemId: string) => void;
  tick: () => void;
  applyOfflineDecay: () => void;
  addExp: (amount: number) => void;
  addLogEntry: (message: string) => void;
  buyItem: (itemId: string) => boolean;
  healPet: () => void;
  incrementBattlesWon: () => void;
  incrementBattlesLost: () => void;
  updatePetHp: (hp: number) => void;
}

export const useGameStore = create<GameState>()(
  persist(
    immer((set, get) => ({
      pet: null,
      inventory: [
        { itemId: 'apple', quantity: 5 },
        { itemId: 'potion', quantity: 3 },
      ],
      gold: INITIAL_GOLD,
      gameLog: [],
      battlesWon: 0,
      battlesLost: 0,

      initPet: (speciesId: string, nickname: string) => {
        set((state) => {
          state.pet = createPet(speciesId, nickname);
          state.gameLog.push({
            message: `${nickname} 来到了你身边！`,
            timestamp: Date.now(),
          });
        });
      },

      feedPet: (itemId: string) => {
        set((state) => {
          if (!state.pet) return;
          const result = coreUseItem(state.inventory, itemId);
          if (!result) return;
          state.inventory = result.inventory;
          state.pet = applyItemEffect(state.pet, result.item.effect);
          state.gameLog.push({
            message: `给 ${state.pet.nickname} 使用了 ${result.item.name}！`,
            timestamp: Date.now(),
          });
        });
      },

      useItemOnPet: (itemId: string) => {
        set((state) => {
          if (!state.pet) return;
          const result = coreUseItem(state.inventory, itemId);
          if (!result) return;
          state.inventory = result.inventory;
          state.pet = applyItemEffect(state.pet, result.item.effect);
          state.gameLog.push({
            message: `使用了 ${result.item.name}！`,
            timestamp: Date.now(),
          });
        });
      },

      tick: () => {
        set((state) => {
          if (!state.pet) return;
          const now = Date.now();
          const elapsed = (now - state.pet.lastTickAt) / 60_000;
          state.pet.vitals = applyVitalsDecay(state.pet.vitals, elapsed);
          state.pet.lastTickAt = now;
        });
      },

      applyOfflineDecay: () => {
        set((state) => {
          if (!state.pet) return;
          const now = Date.now();
          const elapsed = (now - state.pet.lastTickAt) / 60_000;
          if (elapsed > 1) {
            state.pet.vitals = applyVitalsDecay(state.pet.vitals, elapsed);
            state.pet.lastTickAt = now;
            if (elapsed > 60) {
              state.gameLog.push({
                message: `你离开了 ${Math.floor(elapsed / 60)} 小时，${state.pet.nickname} 有些想你...`,
                timestamp: now,
              });
            }
          }
        });
      },

      addExp: (amount: number) => {
        set((state) => {
          if (!state.pet) return;
          const result = addExperience(state.pet, amount);
          state.pet = result.pet;
          for (const msg of result.messages) {
            state.gameLog.push({ message: msg, timestamp: Date.now() });
          }
        });
      },

      addLogEntry: (message: string) => {
        set((state) => {
          state.gameLog.push({ message, timestamp: Date.now() });
          // Keep last 50 entries
          if (state.gameLog.length > 50) {
            state.gameLog = state.gameLog.slice(-50);
          }
        });
      },

      buyItem: (itemId: string) => {
        const state = get();
        const result = coreBuyItem(state.inventory, state.gold, itemId);
        if (!result) return false;
        const item = getItemById(itemId);
        set((s) => {
          s.inventory = result.inventory;
          s.gold = result.gold;
          if (item) {
            s.gameLog.push({
              message: `购买了 ${item.name}！`,
              timestamp: Date.now(),
            });
          }
        });
        return true;
      },

      healPet: () => {
        set((state) => {
          if (!state.pet) return;
          state.pet.stats.hp = state.pet.stats.maxHp;
        });
      },

      incrementBattlesWon: () => set((s) => { s.battlesWon += 1; }),
      incrementBattlesLost: () => set((s) => { s.battlesLost += 1; }),

      updatePetHp: (hp: number) => {
        set((state) => {
          if (!state.pet) return;
          state.pet.stats.hp = Math.max(0, Math.min(state.pet.stats.maxHp, hp));
        });
      },
    })),
    {
      name: 'ganda-save',
      storage: createJSONStorage(() => ({
        getItem: (name: string) => {
          const file = join(getSaveDir(), `${name}.json`);
          try {
            return readFileSync(file, 'utf-8');
          } catch {
            return null;
          }
        },
        setItem: (name: string, value: string) => {
          const dir = getSaveDir();
          mkdirSync(dir, { recursive: true });
          writeFileSync(join(dir, `${name}.json`), value);
        },
        removeItem: (name: string) => {
          const file = join(getSaveDir(), `${name}.json`);
          try { unlinkSync(file); } catch { /* ignore */ }
        },
      })),
    },
  ),
);
