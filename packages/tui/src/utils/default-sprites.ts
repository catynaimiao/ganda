import type { SpriteData } from '@ganda/core';

/**
 * Default procedural sprites for when image assets aren't compiled.
 * These are simple pixel patterns generated in code.
 */
const DEFAULT_SPRITES: Record<string, SpriteData> = {};

function generateCreatureSprite(
  name: string,
  bodyChar: 'round' | 'angular' | 'soft',
): SpriteData {
  const pixels: [number, number][] = [];
  const w = 24;
  const h = 24;
  const cx = 12;
  const cy = 12;

  // Body (circle/diamond/rounded rect)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const dy = y - cy;

      let inside = false;
      if (bodyChar === 'round') {
        inside = dx * dx + dy * dy < 64;
      } else if (bodyChar === 'angular') {
        inside = Math.abs(dx) + Math.abs(dy) < 10;
      } else {
        inside = Math.abs(dx) < 9 && Math.abs(dy) < 7;
      }

      if (inside) pixels.push([x, y]);
    }
  }

  // Eyes
  pixels.push([cx - 3, cy - 2]);
  pixels.push([cx - 3, cy - 1]);
  pixels.push([cx + 3, cy - 2]);
  pixels.push([cx + 3, cy - 1]);

  // Mouth
  for (let x = cx - 2; x <= cx + 2; x++) {
    pixels.push([x, cy + 3]);
  }

  return { name, width: w, height: h, pixels };
}

export function getDefaultSprite(speciesId: string): SpriteData {
  if (DEFAULT_SPRITES[speciesId]) return DEFAULT_SPRITES[speciesId];

  let sprite: SpriteData;
  switch (speciesId) {
    case '001':
    case '002':
    case '003':
      sprite = generateCreatureSprite('TerminalSaur', 'round');
      break;
    case '004':
    case '005':
    case '006':
      sprite = generateCreatureSprite('ByteMander', 'angular');
      break;
    case '007':
    case '008':
    case '009':
      sprite = generateCreatureSprite('ShellByte', 'soft');
      break;
    default:
      sprite = generateCreatureSprite('Unknown', 'round');
  }

  DEFAULT_SPRITES[speciesId] = sprite;
  return sprite;
}
