import type { MoveDefinition } from '../types.js';

export const MOVES: MoveDefinition[] = [
  { id: 'tackle', name: '撞击', type: 'Normal', power: 40, accuracy: 100, pp: 35 },
  { id: 'scratch', name: '抓挠', type: 'Normal', power: 40, accuracy: 100, pp: 35 },
  { id: 'vine_whip', name: '藤鞭', type: 'Grass', power: 45, accuracy: 100, pp: 25 },
  { id: 'razor_leaf', name: '飞叶快刀', type: 'Grass', power: 55, accuracy: 95, pp: 25 },
  { id: 'solar_beam', name: '日光束', type: 'Grass', power: 120, accuracy: 100, pp: 10 },
  { id: 'ember', name: '火花', type: 'Fire', power: 40, accuracy: 100, pp: 25 },
  { id: 'fire_fang', name: '火焰牙', type: 'Fire', power: 65, accuracy: 95, pp: 15 },
  { id: 'flamethrower', name: '喷射火焰', type: 'Fire', power: 90, accuracy: 100, pp: 15 },
  { id: 'water_gun', name: '水枪', type: 'Water', power: 40, accuracy: 100, pp: 25 },
  { id: 'bubble_beam', name: '泡沫光线', type: 'Water', power: 65, accuracy: 100, pp: 20 },
  { id: 'hydro_pump', name: '水炮', type: 'Water', power: 110, accuracy: 80, pp: 5 },
  { id: 'thunder_shock', name: '电击', type: 'Electric', power: 40, accuracy: 100, pp: 30 },
  { id: 'thunderbolt', name: '十万伏特', type: 'Electric', power: 90, accuracy: 100, pp: 15 },
];

export function getMoveById(id: string): MoveDefinition | undefined {
  return MOVES.find((m) => m.id === id);
}
