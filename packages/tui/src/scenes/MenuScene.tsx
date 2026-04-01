import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import { useUIStore } from '../store/ui-store.js';
import { useGameStore } from '../store/game-store.js';
import { getAllSpecies } from '@ganda/core';
import type { SceneType } from '@ganda/core';

export const MenuScene: React.FC = () => {
  const pet = useGameStore((s) => s.pet);
  const initPet = useGameStore((s) => s.initPet);
  const setScene = useUIStore((s) => s.setScene);

  // If a pet exists, show main menu; otherwise show new game flow
  if (pet) {
    return <MainMenu />;
  }
  return <NewGameMenu />;
};

const MainMenu: React.FC = () => {
  const [index, setIndex] = useState(0);
  const setScene = useUIStore((s) => s.setScene);
  const pet = useGameStore((s) => s.pet);

  const items = [
    { id: 'continue', label: '继续游戏' },
    { id: 'quit', label: '退出' },
  ];

  useInput((input, key) => {
    if (key.upArrow) setIndex((i) => Math.max(0, i - 1));
    if (key.downArrow) setIndex((i) => Math.min(items.length - 1, i + 1));
    if (key.return) {
      const choice = items[index].id;
      if (choice === 'continue') setScene('home');
      if (choice === 'quit') process.exit(0);
    }
  });

  return (
    <Box flexDirection="column" alignItems="center" paddingY={2}>
      <Text color="cyan" bold>
        {`
   ██████╗  █████╗ ███╗   ██╗██████╗  █████╗
  ██╔════╝ ██╔══██╗████╗  ██║██╔══██╗██╔══██╗
  ██║  ███╗███████║██╔██╗ ██║██║  ██║███████║
  ██║   ██║██╔══██║██║╚██╗██║██║  ██║██╔══██║
  ╚██████╔╝██║  ██║██║ ╚████║██████╔╝██║  ██║
   ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝╚═════╝ ╚═╝  ╚═╝
        `}
      </Text>
      <Text dimColor>终端宝可梦养成游戏</Text>
      <Box marginTop={1} />
      {pet && <Text>欢迎回来，{pet.nickname} 正在等你！</Text>}
      <Box marginTop={1} flexDirection="column">
        {items.map((item, i) => (
          <Text key={item.id} inverse={i === index}>
            {i === index ? ' ▸ ' : '   '}
            {item.label}
          </Text>
        ))}
      </Box>
      <Box marginTop={1}>
        <Text dimColor>↑↓ 移动  Enter 确认</Text>
      </Box>
    </Box>
  );
};

const NewGameMenu: React.FC = () => {
  const [phase, setPhase] = useState<'select' | 'name'>('select');
  const [speciesIndex, setSpeciesIndex] = useState(0);
  const [nickname, setNickname] = useState('');
  const initPet = useGameStore((s) => s.initPet);
  const setScene = useUIStore((s) => s.setScene);
  const species = getAllSpecies();

  useInput((input, key) => {
    if (phase === 'select') {
      if (key.upArrow) setSpeciesIndex((i) => Math.max(0, i - 1));
      if (key.downArrow) setSpeciesIndex((i) => Math.min(species.length - 1, i + 1));
      if (key.return) {
        setNickname(species[speciesIndex].name);
        setPhase('name');
      }
    } else if (phase === 'name') {
      if (key.return && nickname.trim().length > 0) {
        initPet(species[speciesIndex].id, nickname.trim());
        setScene('home');
      } else if (key.backspace || key.delete) {
        setNickname((n) => n.slice(0, -1));
      } else if (input && !key.ctrl && !key.meta && input.length === 1) {
        setNickname((n) => (n.length < 20 ? n + input : n));
      }
    }
  });

  if (phase === 'name') {
    return (
      <Box flexDirection="column" alignItems="center" paddingY={3}>
        <Text color="cyan" bold>
          给你的 {species[speciesIndex].name} 起个名字吧！
        </Text>
        <Box marginTop={1}>
          <Text>
            {'> '}
            <Text color="green">{nickname}</Text>
            <Text dimColor>▌</Text>
          </Text>
        </Box>
        <Box marginTop={1}>
          <Text dimColor>输入名字后按 Enter 确认</Text>
        </Box>
      </Box>
    );
  }

  return (
    <Box flexDirection="column" alignItems="center" paddingY={2}>
      <Text color="cyan" bold>
        {`
   ██████╗  █████╗ ███╗   ██╗██████╗  █████╗
  ██╔════╝ ██╔══██╗████╗  ██║██╔══██╗██╔══██╗
  ██║  ███╗███████║██╔██╗ ██║██║  ██║███████║
  ██║   ██║██╔══██║██║╚██╗██║██║  ██║██╔══██║
  ╚██████╔╝██║  ██║██║ ╚████║██████╔╝██║  ██║
   ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝╚═════╝ ╚═╝  ╚═╝
        `}
      </Text>
      <Text>选择你的初始精灵：</Text>
      <Box marginTop={1} flexDirection="column">
        {species.map((s, i) => (
          <Box key={s.id}>
            <Text inverse={i === speciesIndex}>
              {i === speciesIndex ? ' ▸ ' : '   '}
              {s.name}
            </Text>
            <Text dimColor>
              {'  '}
              {s.type} — {s.description}
            </Text>
          </Box>
        ))}
      </Box>
      <Box marginTop={1}>
        <Text dimColor>↑↓ 移动  Enter 选择</Text>
      </Box>
    </Box>
  );
};
