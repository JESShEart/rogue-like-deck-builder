import {CardType, ITargetedCard, IUnTargetedCard} from '../battle/ICard';
import {EffectType} from '../battle/IEffect';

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
