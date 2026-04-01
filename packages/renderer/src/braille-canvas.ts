import type { SpriteData } from '@ganda/core';

const BRAILLE_OFFSET = 0x2800;
const PIXEL_MAP: number[][] = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
];

export class BrailleCanvas {
  private buffer: Uint8Array;
  readonly width: number;
  readonly height: number;

  constructor(width: number, height: number) {
    // Ensure dimensions are aligned to braille grid
    this.width = width - (width % 2);
    this.height = height - (height % 4);
    this.buffer = new Uint8Array((this.width / 2) * (this.height / 4));
  }

  set(x: number, y: number): void {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;
    const col = x >> 1;
    const row = y >> 2;
    const charIndex = row * (this.width >> 1) + col;
    this.buffer[charIndex] |= PIXEL_MAP[y & 3][x & 1];
  }

  unset(x: number, y: number): void {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;
    const col = x >> 1;
    const row = y >> 2;
    const charIndex = row * (this.width >> 1) + col;
    this.buffer[charIndex] &= ~PIXEL_MAP[y & 3][x & 1];
  }

  get(x: number, y: number): boolean {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return false;
    const col = x >> 1;
    const row = y >> 2;
    const charIndex = row * (this.width >> 1) + col;
    return (this.buffer[charIndex] & PIXEL_MAP[y & 3][x & 1]) !== 0;
  }

  clear(): void {
    this.buffer.fill(0);
  }

  render(): string[] {
    const cols = this.width >> 1;
    const rows = this.height >> 2;
    const lines: string[] = [];
    for (let row = 0; row < rows; row++) {
      let line = '';
      for (let col = 0; col < cols; col++) {
        const charIndex = row * cols + col;
        line += String.fromCharCode(BRAILLE_OFFSET + this.buffer[charIndex]);
      }
      lines.push(line);
    }
    return lines;
  }

  drawSprite(sprite: SpriteData, offsetX: number, offsetY: number): void {
    for (const [x, y] of sprite.pixels) {
      this.set(x + offsetX, y + offsetY);
    }
  }

  drawLine(x0: number, y0: number, x1: number, y1: number): void {
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = x0;
    let y = y0;

    while (true) {
      this.set(x, y);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }

  drawRect(x: number, y: number, w: number, h: number): void {
    for (let i = x; i < x + w; i++) {
      this.set(i, y);
      this.set(i, y + h - 1);
    }
    for (let j = y; j < y + h; j++) {
      this.set(x, j);
      this.set(x + w - 1, j);
    }
  }

  /** Get the number of text columns this canvas renders to */
  get cols(): number {
    return this.width >> 1;
  }

  /** Get the number of text rows this canvas renders to */
  get rows(): number {
    return this.height >> 2;
  }
}
