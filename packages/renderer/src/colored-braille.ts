import { BrailleCanvas } from './braille-canvas.js';

export class ColoredBrailleRenderer {
  private layers: Map<string, BrailleCanvas> = new Map();
  readonly width: number;
  readonly height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  getLayer(color: string): BrailleCanvas {
    if (!this.layers.has(color)) {
      this.layers.set(color, new BrailleCanvas(this.width, this.height));
    }
    return this.layers.get(color)!;
  }

  clearAll(): void {
    for (const canvas of this.layers.values()) {
      canvas.clear();
    }
  }

  render(): { color: string; lines: string[] }[] {
    return [...this.layers.entries()].map(([color, canvas]) => ({
      color,
      lines: canvas.render(),
    }));
  }
}
