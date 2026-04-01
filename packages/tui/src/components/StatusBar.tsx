import React from 'react';
import { Box, Text } from 'ink';
import type { PetState } from '@ganda/core';
import { expForLevel, expToNextLevel } from '@ganda/core';
import { ProgressBar } from './ProgressBar.js';

interface StatusBarProps {
  pet: PetState;
}

export const StatusBar: React.FC<StatusBarProps> = ({ pet }) => {
  const hpPct = Math.round((pet.stats.hp / pet.stats.maxHp) * 100);
  const currentLevelExp = pet.exp - expForLevel(pet.level);
  const neededExp = expToNextLevel(pet.level);
  const expPct = neededExp > 0 ? Math.round((currentLevelExp / neededExp) * 100) : 100;

  return (
    <Box flexDirection="column" paddingX={1}>
      <Box>
        <Text color="cyan" bold>
          {pet.nickname}
        </Text>
        <Text> Lv.{pet.level}</Text>
        <Text>{'  '}</Text>
        <ProgressBar label="HP" value={hpPct} maxWidth={12} />
        <Text>{'  '}</Text>
        <Text>🍖 {Math.round(pet.vitals.hunger)}%</Text>
      </Box>
      <Box>
        <Text dimColor>{pet.elementType} Type</Text>
        <Text>{'              '}</Text>
        <ProgressBar label="EXP" value={expPct} maxWidth={12} thresholds={{ warn: 0, danger: 0 }} />
      </Box>
    </Box>
  );
};
