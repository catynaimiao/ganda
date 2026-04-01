import React from 'react';
import { Text } from 'ink';

interface ProgressBarProps {
  label: string;
  value: number;
  maxWidth?: number;
  thresholds?: { warn: number; danger: number };
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  label,
  value,
  maxWidth = 12,
  thresholds = { warn: 40, danger: 20 },
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  const filled = Math.round((clamped / 100) * maxWidth);
  const color =
    clamped <= thresholds.danger
      ? 'red'
      : clamped <= thresholds.warn
        ? 'yellow'
        : 'green';

  const bar =
    '█'.repeat(filled) +
    (filled < maxWidth ? '▒' : '') +
    '░'.repeat(Math.max(0, maxWidth - filled - 1));

  return (
    <Text>
      {label} [<Text color={color}>{bar}</Text>] {Math.round(clamped)}%
    </Text>
  );
};
