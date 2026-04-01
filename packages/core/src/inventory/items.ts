import type { ItemDefinition, ItemEffect, PetState, InventoryItem } from '../types.js';

export const ITEMS: ItemDefinition[] = [
  { id: 'apple', name: '苹果', type: 'food', effect: { hunger: 30 }, price: 10 },
  { id: 'steak', name: '牛排', type: 'food', effect: { hunger: 60 }, price: 25 },
  { id: 'cake', name: '蛋糕', type: 'food', effect: { hunger: 20, mood: 30 }, price: 30 },
  { id: 'soap', name: '肥皂', type: 'care', effect: { hygiene: 50 }, price: 15 },
  { id: 'toy_ball', name: '玩具球', type: 'care', effect: { mood: 40 }, price: 20 },
  { id: 'potion', name: '治疗药水', type: 'battle', effect: { heal_hp: 50 }, price: 35 },
  { id: 'super_potion', name: '高级药水', type: 'battle', effect: { heal_hp: 100 }, price: 70 },
  { id: 'energy_drink', name: '能量饮料', type: 'care', effect: { energy: 60 }, price: 25 },
];

export function getItemById(id: string): ItemDefinition | undefined {
  return ITEMS.find((i) => i.id === id);
}

/**
 * Apply an item effect to a pet.
 */
export function applyItemEffect(pet: PetState, effect: ItemEffect): PetState {
  const newPet = { ...pet, vitals: { ...pet.vitals }, stats: { ...pet.stats } };

  if (effect.hunger) {
    newPet.vitals.hunger = Math.min(100, newPet.vitals.hunger + effect.hunger);
  }
  if (effect.mood) {
    newPet.vitals.mood = Math.min(100, newPet.vitals.mood + effect.mood);
  }
  if (effect.hygiene) {
    newPet.vitals.hygiene = Math.min(100, newPet.vitals.hygiene + effect.hygiene);
  }
  if (effect.energy) {
    newPet.vitals.energy = Math.min(100, newPet.vitals.energy + effect.energy);
  }
  if (effect.heal_hp) {
    newPet.stats.hp = Math.min(newPet.stats.maxHp, newPet.stats.hp + effect.heal_hp);
  }

  return newPet;
}

/**
 * Use an item from inventory.
 */
export function useItem(
  inventory: InventoryItem[],
  itemId: string,
): { inventory: InventoryItem[]; item: ItemDefinition } | null {
  const item = getItemById(itemId);
  if (!item) return null;

  const slot = inventory.find((i) => i.itemId === itemId);
  if (!slot || slot.quantity <= 0) return null;

  const newInventory = inventory.map((i) =>
    i.itemId === itemId ? { ...i, quantity: i.quantity - 1 } : i,
  ).filter((i) => i.quantity > 0);

  return { inventory: newInventory, item };
}

/**
 * Buy an item and add to inventory.
 */
export function buyItem(
  inventory: InventoryItem[],
  gold: number,
  itemId: string,
): { inventory: InventoryItem[]; gold: number } | null {
  const item = getItemById(itemId);
  if (!item || gold < item.price) return null;

  const existing = inventory.find((i) => i.itemId === itemId);
  const newInventory = existing
    ? inventory.map((i) =>
        i.itemId === itemId ? { ...i, quantity: i.quantity + 1 } : i,
      )
    : [...inventory, { itemId, quantity: 1 }];

  return { inventory: newInventory, gold: gold - item.price };
}
