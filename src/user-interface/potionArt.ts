import {POTION_ENERGY, POTION_HEAL} from '../engine/battle/Potion';
import potion from './potion/potion.webp';

/** The health potion: a corked flask of red. */
export const POTION_ART = potion;

/** What a potion does, for its tooltips and the shop. */
export const POTION_HELP =
  `Drink it in a fight, on your turn, for ${POTION_ENERGY}\u00a0energy. It heals ${Math.round(POTION_HEAL * 100)}% of your max health.`;

/** What a potion does, in short, for the shop. */
export const POTION_NOTE = `Heals ${Math.round(POTION_HEAL * 100)}% in a fight, for ${POTION_ENERGY}\u00a0energy.`;
