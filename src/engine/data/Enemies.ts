import {CharacterType, IEnemyCharacter} from '../battle/ICharacter';
import {EffectType} from '../battle/IEffect';

export const raider: IEnemyCharacter = {
  characterType: CharacterType.ENEMY,
  health: 30,
  intents: [
    {name: 'Slash', effectList: [{amount: 7, effectType: EffectType.DAMAGE_TARGET}]},
    {name: 'Jab and Cover', effectList: [
      {amount: 3, effectType: EffectType.DAMAGE_TARGET},
      {amount: 4, effectType: EffectType.BLOCK_TARGET},
    ]},
  ],
  maxHealth: 30,
  name: 'Raider',
};

export const brute: IEnemyCharacter = {
  characterType: CharacterType.ENEMY,
  health: 44,
  intents: [
    {name: 'Brace', effectList: [{amount: 8, effectType: EffectType.BLOCK_TARGET}]},
    {name: 'Crush', effectList: [{amount: 13, effectType: EffectType.DAMAGE_TARGET}]},
  ],
  maxHealth: 44,
  name: 'Brute',
};
