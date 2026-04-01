import type { EvolutionChain, EvolutionStage, PetState } from '../types.js';

export const EVOLUTION_CHAINS: EvolutionChain[] = [
  {
    speciesId: '001',
    stages: [
      { stage: 0, speciesId: '001', requiredLevel: 1, spriteSet: '001-terminalsaur', statMultiplier: 1.0 },
      { stage: 1, speciesId: '002', requiredLevel: 16, spriteSet: '002-terminalvy', statMultiplier: 1.4 },
      { stage: 2, speciesId: '003', requiredLevel: 36, spriteSet: '003-megaterminal', statMultiplier: 1.8 },
    ],
  },
  {
    speciesId: '004',
    stages: [
      { stage: 0, speciesId: '004', requiredLevel: 1, spriteSet: '004-bytemander', statMultiplier: 1.0 },
      { stage: 1, speciesId: '005', requiredLevel: 16, spriteSet: '005-bytmeleon', statMultiplier: 1.4 },
      { stage: 2, speciesId: '006', requiredLevel: 36, spriteSet: '006-bytezard', statMultiplier: 1.8 },
    ],
  },
  {
    speciesId: '007',
    stages: [
      { stage: 0, speciesId: '007', requiredLevel: 1, spriteSet: '007-shellbyte', statMultiplier: 1.0 },
      { stage: 1, speciesId: '008', requiredLevel: 16, spriteSet: '008-shellcode', statMultiplier: 1.4 },
      { stage: 2, speciesId: '009', requiredLevel: 36, spriteSet: '009-megashell', statMultiplier: 1.8 },
    ],
  },
];

export function findEvolutionChain(speciesId: string): EvolutionChain | undefined {
  return EVOLUTION_CHAINS.find((c) =>
    c.stages.some((s) => s.speciesId === speciesId),
  );
}

export function checkEvolution(pet: PetState): EvolutionStage | null {
  const chain = findEvolutionChain(pet.speciesId);
  if (!chain) return null;

  const currentIdx = chain.stages.findIndex((s) => s.speciesId === pet.speciesId);
  const nextStage = chain.stages[currentIdx + 1];

  if (nextStage && pet.level >= nextStage.requiredLevel) {
    return nextStage;
  }
  return null;
}
