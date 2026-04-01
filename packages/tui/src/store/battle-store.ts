import { create } from 'zustand';
import type { BattleState, BattleAction } from '@ganda/core';
import { initBattle, executeTurn, enemyAI } from '@ganda/core';

interface BattleStoreState {
  battle: BattleState | null;
  selectedMoveIndex: number;
  menuIndex: number; // 0=attack, 1=defend, 2=bag, 3=flee

  startBattle: (playerPet: import('@ganda/core').PetState) => void;
  executePlayerAction: (action: BattleAction) => void;
  setSelectedMoveIndex: (index: number) => void;
  setMenuIndex: (index: number) => void;
  clearBattle: () => void;
}

export const useBattleStore = create<BattleStoreState>()((set, get) => ({
  battle: null,
  selectedMoveIndex: 0,
  menuIndex: 0,

  startBattle: (playerPet) => {
    const battle = initBattle(playerPet);
    set({ battle, selectedMoveIndex: 0, menuIndex: 0 });
  },

  executePlayerAction: (action) => {
    const { battle } = get();
    if (!battle || battle.isOver) return;

    const enemyAction = enemyAI(battle.enemyPet, battle.playerPet);
    const newState = executeTurn(battle, action, enemyAction);
    set({ battle: newState });
  },

  setSelectedMoveIndex: (index) => set({ selectedMoveIndex: index }),
  setMenuIndex: (index) => set({ menuIndex: index }),

  clearBattle: () => set({ battle: null, selectedMoveIndex: 0, menuIndex: 0 }),
}));
