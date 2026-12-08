/**
 * The health potion: bought at a shop, carried on the hero's belt, and drunk in a fight on
 * the hero's turn. Its limits keep it a safety net rather than a second rest stop.
 */

/** Share of max health a potion heals. A rest heals a little more (REST_HEAL). */
export const POTION_HEAL = 0.25;

/** Energy it takes to drink one, so a potion costs a card play on that turn. */
export const POTION_ENERGY = 1;

/** Potions the hero's belt holds. A full belt can't buy another. */
export const POTION_BELT = 1;

/** How much a potion heals a hero with this max health, before it's capped at the health missing. */
export function potionHealAmount(maxHealth: number): number {
  return Math.floor(maxHealth * POTION_HEAL);
}
