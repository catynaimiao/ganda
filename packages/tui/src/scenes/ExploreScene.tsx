import React, { useState, useEffect } from 'react';
import { Box, Text, useInput } from 'ink';
import { useGameStore } from '../store/game-store.js';
import { useBattleStore } from '../store/battle-store.js';
import { useUIStore } from '../store/ui-store.js';
import { ENCOUNTER_RATE, ITEM_FIND_RATE } from '@ganda/core';
import { ITEMS } from '@ganda/core';

type ExplorePhase = 'walking' | 'event' | 'done';

export const ExploreScene: React.FC = () => {
  const pet = useGameStore((s) => s.pet);
  const addLogEntry = useGameStore((s) => s.addLogEntry);
  const addExp = useGameStore((s) => s.addExp);
  const setScene = useUIStore((s) => s.setScene);
  const startBattle = useBattleStore((s) => s.startBattle);

  const [phase, setPhase] = useState<ExplorePhase>('walking');
  const [message, setMessage] = useState('正在探险...');
  const [dots, setDots] = useState('');

  useEffect(() => {
    if (phase !== 'walking') return;
    const timer = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '' : d + '.'));
    }, 400);

    const eventTimer = setTimeout(() => {
      clearInterval(timer);
      const roll = Math.random();

      if (roll < ENCOUNTER_RATE) {
        // Encounter enemy
        setMessage('草丛中跳出了一只野生精灵！');
        setPhase('event');
      } else if (roll < ENCOUNTER_RATE + ITEM_FIND_RATE) {
        // Find item
        const findableItems = ITEMS.filter((i) => i.type === 'food' || i.type === 'care');
        const found = findableItems[Math.floor(Math.random() * findableItems.length)];
        addLogEntry(`探险中发现了 ${found.name}！`);
        // Add to inventory
        useGameStore.setState((state) => {
          const existing = state.inventory.find((i) => i.itemId === found.id);
          if (existing) {
            return {
              inventory: state.inventory.map((i) =>
                i.itemId === found.id ? { ...i, quantity: i.quantity + 1 } : i,
              ),
            };
          }
          return { inventory: [...state.inventory, { itemId: found.id, quantity: 1 }] };
        });
        setMessage(`发现了 ${found.name}！已放入背包。`);
        setPhase('done');
      } else {
        // Nothing happened, gain small exp
        addExp(5);
        setMessage('探险了一圈，什么都没发现，但获得了一些经验。');
        setPhase('done');
      }
    }, 2000);

    return () => {
      clearInterval(timer);
      clearTimeout(eventTimer);
    };
  }, [phase]);

  useInput((input, key) => {
    if (phase === 'event' && key.return && pet) {
      startBattle(pet);
      setScene('battle');
    }
    if (phase === 'done' && key.return) {
      setScene('home');
    }
    if (key.escape) {
      setScene('home');
    }
  });

  return (
    <Box flexDirection="column" alignItems="center" paddingY={4}>
      <Text color="cyan" bold>
        🗺️ 探险
      </Text>
      <Box marginTop={2}>
        {phase === 'walking' ? (
          <Text>
            {pet?.nickname} 正在探索周围{dots}
          </Text>
        ) : (
          <Text color={phase === 'event' ? 'red' : 'green'}>{message}</Text>
        )}
      </Box>
      <Box marginTop={2}>
        {phase === 'event' && (
          <Text color="yellow">按 Enter 进入战斗！</Text>
        )}
        {phase === 'done' && (
          <Text dimColor>按 Enter 返回</Text>
        )}
        {phase === 'walking' && (
          <Text dimColor>Esc 返回</Text>
        )}
      </Box>
    </Box>
  );
};
