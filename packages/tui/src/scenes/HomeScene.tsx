import React, { useState, useMemo } from 'react';
import { Box, Text, useInput } from 'ink';
import { useGameStore } from '../store/game-store.js';
import { useUIStore } from '../store/ui-store.js';
import { StatusBar } from '../components/StatusBar.js';
import { ProgressBar } from '../components/ProgressBar.js';
import { DialogBox } from '../components/DialogBox.js';
import { SpriteView } from '../components/SpriteView.js';
import { getDefaultSprite } from '../utils/default-sprites.js';
import type { SceneType } from '@ganda/core';

export const HomeScene: React.FC = () => {
  const pet = useGameStore((s) => s.pet);
  const gameLog = useGameStore((s) => s.gameLog);
  const inventory = useGameStore((s) => s.inventory);
  const gold = useGameStore((s) => s.gold);
  const feedPet = useGameStore((s) => s.feedPet);
  const addExp = useGameStore((s) => s.addExp);
  const addLogEntry = useGameStore((s) => s.addLogEntry);
  const setScene = useUIStore((s) => s.setScene);
  const [menuIndex, setMenuIndex] = useState(0);

  const menuItems = [
    { id: 'feed', label: '喂食', icon: '🍎' },
    { id: 'train', label: '特训', icon: '⚡' },
    { id: 'clean', label: '清洁', icon: '🧼' },
    { id: 'explore', label: '探险', icon: '🗺️' },
    { id: 'shop', label: '商店', icon: '🏪' },
    { id: 'status', label: '状态', icon: '📊' },
  ];

  useInput((input, key) => {
    if (key.upArrow) setMenuIndex((i) => Math.max(0, i - 1));
    if (key.downArrow) setMenuIndex((i) => Math.min(menuItems.length - 1, i + 1));
    if (key.escape) setScene('menu');

    if (key.return && pet) {
      const action = menuItems[menuIndex].id;
      switch (action) {
        case 'feed': {
          const foodItem = inventory.find(
            (i) => i.itemId === 'apple' || i.itemId === 'steak' || i.itemId === 'cake',
          );
          if (foodItem) {
            feedPet(foodItem.itemId);
          } else {
            addLogEntry('背包里没有食物了！');
          }
          break;
        }
        case 'train': {
          if (pet.vitals.energy >= 20) {
            addExp(10 + Math.floor(Math.random() * 10));
            addLogEntry(`${pet.nickname} 进行了特训！精力 -20`);
            // Deducting energy is handled via the store
            useGameStore.getState().tick();
          } else {
            addLogEntry(`${pet.nickname} 太累了，需要休息...`);
          }
          break;
        }
        case 'clean': {
          const soap = inventory.find((i) => i.itemId === 'soap');
          if (soap) {
            feedPet('soap');
          } else {
            addLogEntry('没有肥皂了！');
          }
          break;
        }
        case 'explore':
          setScene('explore');
          break;
        case 'shop':
          setScene('shop');
          break;
        case 'status':
          // Show extra status info in log
          addLogEntry(
            `状态 — HP:${pet.stats.hp}/${pet.stats.maxHp} ATK:${pet.stats.attack} DEF:${pet.stats.defense} SPD:${pet.stats.speed}`,
          );
          addLogEntry(
            `养成 — 饱食:${Math.round(pet.vitals.hunger)}% 心情:${Math.round(pet.vitals.mood)}% 清洁:${Math.round(pet.vitals.hygiene)}% 精力:${Math.round(pet.vitals.energy)}%`,
          );
          break;
      }
    }
  });

  if (!pet) return <Text>没有宠物数据...</Text>;

  const sprite = getDefaultSprite(pet.speciesId);
  const lastLog = gameLog.slice(-4);
  const moodText =
    pet.vitals.mood >= 80
      ? '看起来很开心！'
      : pet.vitals.mood >= 50
        ? '心情还不错。'
        : pet.vitals.mood >= 20
          ? '有点低落...'
          : '非常沮丧...';

  return (
    <Box flexDirection="column">
      {/* Header / Status */}
      <StatusBar pet={pet} />

      <Box borderStyle="single" borderColor="gray" height={1} />

      {/* Main Stage */}
      <Box flexDirection="row" height={10}>
        <Box flexDirection="column" alignItems="center" width="60%">
          <SpriteView
            sprite={sprite}
            canvasWidth={48}
            canvasHeight={28}
            color="white"
          />
          <Text dimColor>~ {moodText} ~</Text>
        </Box>
        <Box flexDirection="column" width="40%" paddingX={1}>
          <Text color="yellow" bold>
            💰 {gold}G
          </Text>
          <ProgressBar label="饱食" value={pet.vitals.hunger} maxWidth={10} />
          <ProgressBar label="心情" value={pet.vitals.mood} maxWidth={10} />
          <ProgressBar label="清洁" value={pet.vitals.hygiene} maxWidth={10} />
          <ProgressBar
            label="精力"
            value={pet.vitals.energy}
            maxWidth={10}
            thresholds={{ warn: 30, danger: 10 }}
          />
        </Box>
      </Box>

      <Box borderStyle="single" borderColor="gray" height={1} />

      {/* Footer: Log + Menu */}
      <Box flexDirection="row" height={7}>
        <Box flexDirection="column" width="55%" paddingX={1}>
          {lastLog.map((log, i) => (
            <Text key={i} dimColor={i < lastLog.length - 1} wrap="truncate">
              {'> '}
              {log.message}
            </Text>
          ))}
        </Box>
        <Box flexDirection="column" width="45%" paddingX={1}>
          {menuItems.map((item, i) => (
            <Text key={item.id} inverse={i === menuIndex} wrap="truncate">
              {i === menuIndex ? '▸' : ' '} {item.icon} {item.label}
            </Text>
          ))}
        </Box>
      </Box>
    </Box>
  );
};
