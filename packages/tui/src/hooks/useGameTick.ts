import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/game-store.js';

export function useGameTick(intervalMs: number = 60_000) {
  const tick = useGameStore((s) => s.tick);
  const applyOfflineDecay = useGameStore((s) => s.applyOfflineDecay);
  const hasAppliedOffline = useRef(false);

  useEffect(() => {
    if (!hasAppliedOffline.current) {
      applyOfflineDecay();
      hasAppliedOffline.current = true;
    }
  }, [applyOfflineDecay]);

  useEffect(() => {
    const timer = setInterval(tick, intervalMs);
    return () => clearInterval(timer);
  }, [tick, intervalMs]);
}
