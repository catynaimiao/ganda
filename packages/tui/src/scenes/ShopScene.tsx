import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { useGameStore } from '../store/game-store.js';
import { useUIStore } from '../store/ui-store.js';
import { ITEMS, type ItemDefinition } from '@ganda/core';

export const ShopScene: React.FC = () => {
  const gold = useGameStore((s) => s.gold);
  const buyItem = useGameStore((s) => s.buyItem);
  const addLogEntry = useGameStore((s) => s.addLogEntry);
  const setScene = useUIStore((s) => s.setScene);
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState('欢迎光临！请选购商品。');

  const shopItems = ITEMS;

  useInput((input, key) => {
    if (key.escape) setScene('home');
    if (key.upArrow) setIndex((i) => Math.max(0, i - 1));
    if (key.downArrow) setIndex((i) => Math.min(shopItems.length - 1, i + 1));
    if (key.return) {
      const item = shopItems[index];
      if (gold >= item.price) {
        const success = buyItem(item.id);
        if (success) {
          setMessage(`购买了 ${item.name}！`);
        }
      } else {
        setMessage('金币不足！');
      }
    }
  });

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Box>
        <Text color="cyan" bold>
          🏪 商店
        </Text>
        <Text>{'    '}</Text>
        <Text color="yellow">💰 {gold}G</Text>
      </Box>
      <Box marginTop={1}>
        <Text dimColor>{message}</Text>
      </Box>
      <Box marginTop={1} flexDirection="column">
        {shopItems.map((item, i) => (
          <Text key={item.id} inverse={i === index} wrap="truncate">
            {i === index ? '▸' : ' '} {item.name}
            {'  '}
            <Text color="yellow">{item.price}G</Text>
            {'  '}
            <Text dimColor>
              {item.type === 'food'
                ? '食物'
                : item.type === 'care'
                  ? '养护'
                  : '战斗'}
              {' — '}
              {formatEffect(item)}
            </Text>
          </Text>
        ))}
      </Box>
      <Box marginTop={1}>
        <Text dimColor>↑↓ 选择  Enter 购买  Esc 返回</Text>
      </Box>
    </Box>
  );
};

function formatEffect(item: ItemDefinition): string {
  const parts: string[] = [];
  const e = item.effect;
  if (e.hunger) parts.push(`饱食+${e.hunger}`);
  if (e.mood) parts.push(`心情+${e.mood}`);
  if (e.hygiene) parts.push(`清洁+${e.hygiene}`);
  if (e.energy) parts.push(`精力+${e.energy}`);
  if (e.heal_hp) parts.push(`HP+${e.heal_hp}`);
  return parts.join(' ');
}
