import React from 'react';
import { Box, Text, useInput } from 'ink';

interface MenuItem {
  id: string;
  label: string;
  icon?: string;
}

interface ActionMenuProps {
  items: MenuItem[];
  selectedIndex: number;
  onSelect: (id: string) => void;
  onMove: (delta: number) => void;
}

export const ActionMenu: React.FC<ActionMenuProps> = ({
  items,
  selectedIndex,
  onSelect,
  onMove,
}) => {
  useInput((input, key) => {
    if (key.upArrow) onMove(-1);
    if (key.downArrow) onMove(1);
    if (key.return) onSelect(items[selectedIndex].id);
  });

  return (
    <Box flexDirection="column">
      {items.map((item, i) => (
        <Text key={item.id} inverse={i === selectedIndex}>
          {i === selectedIndex ? ' ▸ ' : '   '}
          [{item.icon ?? '◆'}] {item.label}
        </Text>
      ))}
    </Box>
  );
};
