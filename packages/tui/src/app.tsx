import React from 'react';
import { Box, Text } from 'ink';
import { useUIStore } from './store/ui-store.js';
import { useGameStore } from './store/game-store.js';
import { useGameTick } from './hooks/useGameTick.js';
import { useKeymap } from './hooks/useKeymap.js';
import { useScreen } from './hooks/useScreen.js';
import { HomeScene } from './scenes/HomeScene.js';
import { BattleScene } from './scenes/BattleScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { ExploreScene } from './scenes/ExploreScene.js';
import { ShopScene } from './scenes/ShopScene.js';
import { GameFrame } from './components/GameFrame.js';
import { MIN_COLS, MIN_ROWS } from '@ganda/core';

export const App: React.FC = () => {
  const { cols, rows } = useScreen();
  const scene = useUIStore((s) => s.currentScene);

  useGameTick(60_000);
  useKeymap();

  if (cols < MIN_COLS || rows < MIN_ROWS) {
    return (
      <Box justifyContent="center" alignItems="center">
        <Text color="yellow">
          请将终端窗口调整至至少 {MIN_COLS}×{MIN_ROWS}
          {' '}(当前: {cols}×{rows})
        </Text>
      </Box>
    );
  }

  return (
    <GameFrame>
      {scene === 'menu' && <MenuScene />}
      {scene === 'home' && <HomeScene />}
      {scene === 'battle' && <BattleScene />}
      {scene === 'explore' && <ExploreScene />}
      {scene === 'shop' && <ShopScene />}
    </GameFrame>
  );
};
