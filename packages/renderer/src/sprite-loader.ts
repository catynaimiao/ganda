import type { SpriteData, SpriteFrames } from '@ganda/core';
import { readFileSync } from 'fs';

const spriteCache = new Map<string, SpriteFrames>();

export function loadSpriteFile(filePath: string): SpriteFrames {
  const cached = spriteCache.get(filePath);
  if (cached) return cached;

  const raw = readFileSync(filePath, 'utf-8');
  const data = JSON.parse(raw) as SpriteFrames;
  spriteCache.set(filePath, data);
  return data;
}

export function getSpriteFrame(
  frames: SpriteFrames,
  action: string,
  frameIndex: number,
): SpriteData | null {
  const actionFrames = frames[action];
  if (!actionFrames || actionFrames.length === 0) return null;
  return actionFrames[frameIndex % actionFrames.length];
}

export function clearSpriteCache(): void {
  spriteCache.clear();
}
