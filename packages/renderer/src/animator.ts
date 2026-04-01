import type { SpriteFrames, SpriteData } from '@ganda/core';
import { getSpriteFrame } from './sprite-loader.js';

export interface AnimationState {
  action: string;
  frameIndex: number;
  elapsed: number;
  loop: boolean;
  onComplete?: () => void;
}

export class Animator {
  private state: AnimationState;
  private frameIntervalMs: number;
  private frames: SpriteFrames;

  constructor(frames: SpriteFrames, action: string = 'idle', fps: number = 2) {
    this.frames = frames;
    this.frameIntervalMs = 1000 / fps;
    this.state = {
      action,
      frameIndex: 0,
      elapsed: 0,
      loop: true,
    };
  }

  play(action: string, loop: boolean = true, onComplete?: () => void): void {
    this.state = {
      action,
      frameIndex: 0,
      elapsed: 0,
      loop,
      onComplete,
    };
  }

  update(deltaMs: number): void {
    this.state.elapsed += deltaMs;
    const totalFrames = this.frames[this.state.action]?.length ?? 1;

    if (this.state.elapsed >= this.frameIntervalMs) {
      this.state.elapsed -= this.frameIntervalMs;
      this.state.frameIndex++;

      if (this.state.frameIndex >= totalFrames) {
        if (this.state.loop) {
          this.state.frameIndex = 0;
        } else {
          this.state.frameIndex = totalFrames - 1;
          this.state.onComplete?.();
        }
      }
    }
  }

  getCurrentFrame(): SpriteData | null {
    return getSpriteFrame(this.frames, this.state.action, this.state.frameIndex);
  }

  get currentAction(): string {
    return this.state.action;
  }

  get currentFrameIndex(): number {
    return this.state.frameIndex;
  }
}
