/**
 * PNG → Braille JSON sprite compiler
 *
 * Usage: tsx scripts/compile-sprites.ts
 *
 * Reads PNG files from assets/sprites/<species>/
 * Outputs JSON to assets/compiled/<species>.json
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

interface SpriteData {
  name: string;
  width: number;
  height: number;
  pixels: [number, number][];
}

async function main() {
  const speciesDir = './assets/sprites';
  const outDir = './assets/compiled';

  if (!existsSync(speciesDir)) {
    console.log('ℹ No sprites directory found. Creating placeholder sprites...');
    mkdirSync(outDir, { recursive: true });
    generatePlaceholderSprites(outDir);
    return;
  }

  mkdirSync(outDir, { recursive: true });

  let hasJimp = false;
  try {
    await import('jimp');
    hasJimp = true;
  } catch {
    console.log('ℹ jimp not installed. Generating placeholder sprites instead.');
    generatePlaceholderSprites(outDir);
    return;
  }

  const { Jimp } = await import('jimp');

  for (const species of readdirSync(speciesDir)) {
    const dir = join(speciesDir, species);
    const frames: Record<string, SpriteData[]> = {};

    const files = readdirSync(dir).filter((f) => f.endsWith('.png'));
    for (const file of files) {
      const action = file.replace(/[-_]\d+\.png$/, '');
      const image = await Jimp.read(join(dir, file));
      const { width, height } = image.bitmap;
      const pixels: [number, number][] = [];

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const color = image.getPixelColor(x, y);
          const rgba = Jimp.intToRGBA(color);
          const brightness = 0.299 * rgba.r + 0.587 * rgba.g + 0.114 * rgba.b;
          if (rgba.a >= 128 && brightness < 180) {
            pixels.push([x, y]);
          }
        }
      }

      const sprite: SpriteData = {
        name: file.replace('.png', ''),
        width,
        height,
        pixels,
      };
      (frames[action] ??= []).push(sprite);
    }

    writeFileSync(join(outDir, `${species}.json`), JSON.stringify(frames, null, 2));
    console.log(`✔ Compiled: ${species}`);
  }
}

function generatePlaceholderSprites(outDir: string) {
  const creatures = [
    { name: '001-terminalsaur', shape: 'round' as const },
    { name: '004-bytemander', shape: 'angular' as const },
    { name: '007-shellbyte', shape: 'soft' as const },
  ];

  for (const creature of creatures) {
    const pixels: [number, number][] = [];
    const w = 32;
    const h = 32;
    const cx = 16;
    const cy = 16;

    // Body
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = x - cx;
        const dy = y - cy;
        let inside = false;

        if (creature.shape === 'round') {
          inside = dx * dx + dy * dy < 100;
        } else if (creature.shape === 'angular') {
          inside = Math.abs(dx) + Math.abs(dy) < 12;
        } else {
          inside = Math.abs(dx) < 11 && Math.abs(dy) < 9;
        }

        if (inside) pixels.push([x, y]);
      }
    }

    // Eyes
    pixels.push([cx - 4, cy - 3], [cx - 4, cy - 2]);
    pixels.push([cx + 4, cy - 3], [cx + 4, cy - 2]);

    // Mouth
    for (let x = cx - 3; x <= cx + 3; x++) {
      pixels.push([x, cy + 4]);
    }

    // Slightly offset version for frame 2
    const pixels2 = pixels.map(([x, y]) => [x, y + 1] as [number, number]);

    const frames = {
      idle: [
        { name: `${creature.name}-idle-1`, width: w, height: h, pixels },
        { name: `${creature.name}-idle-2`, width: w, height: h, pixels: pixels2 },
      ],
      attack: [
        { name: `${creature.name}-attack`, width: w, height: h, pixels },
      ],
    };

    writeFileSync(join(outDir, `${creature.name}.json`), JSON.stringify(frames, null, 2));
    console.log(`✔ Generated placeholder: ${creature.name}`);
  }
}

main().catch(console.error);
