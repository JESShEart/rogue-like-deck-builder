import {CardType, ITargetedCard, IUnTargetedCard} from '../battle/ICard';
import {EffectType} from '../battle/IEffect';
import {StatusType} from '../battle/IStatus';

export const strike: ITargetedCard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [{amount: 6, effectType: EffectType.DAMAGE_TARGET}],
  name: 'Strike',
};

export const defend: IUnTargetedCard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [{amount: 5, effectType: EffectType.BLOCK_TARGET}],
  name: 'Defend',
};

export const heavyBlow: ITargetedCard = {
  cardType: CardType.TARGETED,
  cost: 2,
  effectList: [{amount: 12, effectType: EffectType.DAMAGE_TARGET}],
  name: 'Heavy Blow',
};

export const STARTER_DECK = [
  strike, strike, strike, strike, strike,
  defend, defend, defend, defend,
  heavyBlow,
];

// Cards that can be won after a fight.

export const sunder: ITargetedCard = {
  cardType: CardType.TARGETED,
  cost: 2,
  effectList: [
    {amount: 8, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
  ],
  name: 'Sunder',
};

export const hobble: ITargetedCard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ],
  name: 'Hobble',
};

export const toxicDart: ITargetedCard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [{amount: 5, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON}],
  name: 'Toxic Dart',
};

export const venomStrike: ITargetedCard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [
    {amount: 5, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ],
  name: 'Venom Strike',
};

export const shieldWall: IUnTargetedCard = {
  cardType: CardType.UN_TARGETED,
  cost: 2,
  effectList: [{amount: 13, effectType: EffectType.BLOCK_TARGET}],
  name: 'Shield Wall',
};

export const quickJab: ITargetedCard = {
  cardType: CardType.TARGETED,
  cost: 0,
  effectList: [{amount: 4, effectType: EffectType.DAMAGE_TARGET}],
  name: 'Quick Jab',
};

export const secondWind: IUnTargetedCard = {
  cardType: CardType.UN_TARGETED,
  cost: 1,
  effectList: [
    {amount: 4, effectType: EffectType.BLOCK_TARGET},
    {effectType: EffectType.DRAW_EFFECT},
  ],
  name: 'Second Wind',
};

export const shieldBash: ITargetedCard = {
  cardType: CardType.TARGETED,
  cost: 1,
  effectList: [
    {amount: 5, effectType: EffectType.DAMAGE_TARGET},
    {amount: 5, effectType: EffectType.BLOCK_TARGET},
  ],
  name: 'Shield Bash',
};

/** Every card a fight can offer as a reward. */
export const REWARD_POOL = [sunder, hobble, toxicDart, venomStrike, shieldWall, quickJab, secondWind, shieldBash];

/** Every card in the game, so a save can store card names and find the cards again. */
export const ALL_CARDS = [...new Set([...STARTER_DECK, ...REWARD_POOL])];
