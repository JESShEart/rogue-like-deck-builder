import {
  POTION_BLOCK, POTION_ENERGY_GAIN, POTION_HEAL, POTION_REGENERATE, POTION_SHARPEN, PotionKind, POTIONS,
} from '../engine/battle/Potion';
import {REGENERATE_BREAK} from '../engine/battle/StatusService';
import block from './potion/block.webp';
import energy from './potion/energy.webp';
import health from './potion/health.webp';
import regenerate from './potion/regenerate.webp';
import strength from './potion/strength.webp';

/** Each potion's picture: the same corked flask, its color telling them apart. */
export const POTION_ART: {readonly [kind in PotionKind]: string} = {
  [PotionKind.HEALTH]: health,
  [PotionKind.BLOCK]: block,
  [PotionKind.ENERGY]: energy,
  [PotionKind.REGENERATE]: regenerate,
  [PotionKind.STRENGTH]: strength,
};

/** What each potion does once drunk, in short, for the shop. */
export const POTION_EFFECT: {readonly [kind in PotionKind]: string} = {
  [PotionKind.HEALTH]: `Heals ${Math.round(POTION_HEAL * 100)}% of your max health.`,
  [PotionKind.BLOCK]: `Gain ${POTION_BLOCK} block.`,
  [PotionKind.ENERGY]: `Gain ${POTION_ENERGY_GAIN} energy this turn.`,
  [PotionKind.REGENERATE]: `Heal ${POTION_REGENERATE} at the start of each turn this fight.`,
  [PotionKind.STRENGTH]: `Every hit deals ${POTION_SHARPEN} more damage this turn.`,
};

/** The catch, where a potion has one: too long for the shop's card, so only its tooltips tell it. */
const POTION_CATCH: {readonly [kind in PotionKind]?: string} = {
  [PotionKind.REGENERATE]: `A heal is skipped if you lost ${POTION_REGENERATE * REGENERATE_BREAK} or more health since your last turn.`,
};

/** What drinking it takes. */
export const potionCost = (kind: PotionKind): string => {
  const energy = POTIONS[kind].energy;
  return energy ? `Drink it on your turn for ${energy}\u00a0energy.` : 'Drink it on your turn. It costs no energy.';
};

/** The whole of what a potion does, for its tooltips. */
export const potionHelp = (kind: PotionKind): string =>
  [POTION_EFFECT[kind], POTION_CATCH[kind], potionCost(kind)].filter(Boolean).join(' ');
