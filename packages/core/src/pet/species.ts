import type { SpeciesDefinition } from '../types.js';

export const SPECIES: SpeciesDefinition[] = [
  {
    id: '001',
    name: 'TerminalSaur',
    type: 'Grass',
    description: '终端世界中最古老的精灵，身上长满ASCII叶子。',
    base_stats: { hp: 45, attack: 49, defense: 49, speed: 45 },
    moves_learn: [
      { level: 1, moveId: 'tackle' },
      { level: 5, moveId: 'vine_whip' },
      { level: 12, moveId: 'razor_leaf' },
      { level: 20, moveId: 'solar_beam' },
    ],
    evolution_level: 16,
  },
  {
    id: '004',
    name: 'ByteMander',
    type: 'Fire',
    description: '尾巴上燃烧着0和1组成的数据火焰。',
    base_stats: { hp: 39, attack: 52, defense: 43, speed: 65 },
    moves_learn: [
      { level: 1, moveId: 'scratch' },
      { level: 5, moveId: 'ember' },
      { level: 12, moveId: 'fire_fang' },
      { level: 20, moveId: 'flamethrower' },
    ],
    evolution_level: 16,
  },
  {
    id: '007',
    name: 'ShellByte',
    type: 'Water',
    description: '壳上布满了十六进制代码的水系精灵。',
    base_stats: { hp: 44, attack: 48, defense: 65, speed: 43 },
    moves_learn: [
      { level: 1, moveId: 'tackle' },
      { level: 5, moveId: 'water_gun' },
      { level: 12, moveId: 'bubble_beam' },
      { level: 20, moveId: 'hydro_pump' },
    ],
    evolution_level: 16,
  },
];

export function getSpeciesById(id: string): SpeciesDefinition | undefined {
  return SPECIES.find((s) => s.id === id);
}

export function getAllSpecies(): SpeciesDefinition[] {
  return SPECIES;
}
