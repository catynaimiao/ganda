import { useInput } from 'ink';
import { useUIStore } from '../store/ui-store.js';
import type { SceneType } from '@ganda/core';

export function useKeymap() {
  const setScene = useUIStore((s) => s.setScene);
  const currentScene = useUIStore((s) => s.currentScene);

  useInput((input, key) => {
    // Global: Esc to go back
    if (key.escape) {
      if (currentScene !== 'menu') {
        setScene('home' as SceneType);
      }
    }

    // Global: q to quit (handled at app level)
    if (input === 'q' && currentScene === 'menu') {
      process.exit(0);
    }
  });
}
