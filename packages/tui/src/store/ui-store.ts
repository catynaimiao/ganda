import type { SceneType } from '@ganda/core';
import { create } from 'zustand';

interface UIState {
  currentScene: SceneType;
  menuIndex: number;
  isTransitioning: boolean;

  setScene: (scene: SceneType) => void;
  setMenuIndex: (index: number) => void;
  setTransitioning: (v: boolean) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  currentScene: 'menu',
  menuIndex: 0,
  isTransitioning: false,

  setScene: (scene) => set({ currentScene: scene, menuIndex: 0 }),
  setMenuIndex: (index) => set({ menuIndex: index }),
  setTransitioning: (v) => set({ isTransitioning: v }),
}));
