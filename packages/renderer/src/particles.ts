export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export interface ParticleEmitter {
  particles: Particle[];
  color: string;
}

export function createHeartBurst(centerX: number, centerY: number): ParticleEmitter {
  const particles: Particle[] = [];
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * 2 * i) / 12;
    particles.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * 2,
      vy: Math.sin(angle) * 1.5 - 1,
      life: 8,
    });
  }
  return { particles, color: 'red' };
}

export function createExplosion(centerX: number, centerY: number, color: string): ParticleEmitter {
  const particles: Particle[] = [];
  for (let i = 0; i < 20; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 3;
    particles.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 4 + Math.floor(Math.random() * 4),
    });
  }
  return { particles, color };
}

export function createTypeExplosion(centerX: number, centerY: number, elementType: string): ParticleEmitter {
  const colorMap: Record<string, string> = {
    Fire: '#ff6600',
    Water: '#0088ff',
    Grass: '#00cc44',
    Electric: '#ffcc00',
    Normal: 'white',
  };
  return createExplosion(centerX, centerY, colorMap[elementType] ?? 'white');
}

export function tickParticles(emitter: ParticleEmitter): ParticleEmitter {
  const alive = emitter.particles
    .map((p) => ({
      ...p,
      x: p.x + p.vx,
      y: p.y + p.vy,
      life: p.life - 1,
    }))
    .filter((p) => p.life > 0);
  return { ...emitter, particles: alive };
}

export function isEmitterDead(emitter: ParticleEmitter): boolean {
  return emitter.particles.length === 0;
}
