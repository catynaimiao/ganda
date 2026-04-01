import React, { useMemo } from 'react';
import { Box, Text } from 'ink';
import { BrailleCanvas } from '@ganda/renderer';
import type { SpriteData } from '@ganda/core';

interface SpriteViewProps {
  sprite: SpriteData | null;
  canvasWidth?: number;
  canvasHeight?: number;
  offsetX?: number;
  offsetY?: number;
  color?: string;
  flicker?: boolean;
}

export const SpriteView: React.FC<SpriteViewProps> = ({
  sprite,
  canvasWidth = 64,
  canvasHeight = 32,
  offsetX = 0,
  offsetY = 0,
  color = 'white',
  flicker = false,
}) => {
  const lines = useMemo(() => {
    const canvas = new BrailleCanvas(canvasWidth, canvasHeight);
    if (sprite && !flicker) {
      // Center the sprite
      const sx = offsetX + Math.floor((canvasWidth - sprite.width) / 2);
      const sy = offsetY + Math.floor((canvasHeight - sprite.height) / 2);
      canvas.drawSprite(sprite, sx, sy);
    }
    return canvas.render();
  }, [sprite, canvasWidth, canvasHeight, offsetX, offsetY, flicker]);

  return (
    <Box flexDirection="column" alignItems="center">
      {lines.map((line, i) => (
        <Text key={i} color={color}>
          {line}
        </Text>
      ))}
    </Box>
  );
};
