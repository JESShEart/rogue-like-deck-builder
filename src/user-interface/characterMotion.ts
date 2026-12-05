import {CharacterType, IdentifiedCharacter} from '../engine/battle/ICharacter';
import {EffectType, IEffect} from '../engine/battle/IEffect';

/** How a character's portrait moves while an effect plays. */
export type CharacterMotion =
  | 'lunge-right' // the hero attacking: a quick step toward the enemies and back
  | 'lunge-left' // an enemy attacking the hero
  | 'hit' // took direct damage: a shake
  | 'blocked' // a hit that block fully absorbed: a shield flash, no shake
  | 'poison'; // damage over time: a tint pulse, no shake

/**
 * The motion for this character during the active effect, if any. Acting on
 * another character (damage or a status) is a lunge; effects on yourself, such
 * as block, stay put.
 */
export function characterMotion(character: IdentifiedCharacter, effect?: IEffect): CharacterMotion | undefined {
  if (!effect || !('targetId' in effect) || effect.targetId === undefined) { return undefined; }
  const actsOnOther = effect.effectType === EffectType.DAMAGE_TARGET || effect.effectType === EffectType.APPLY_STATUS;
  if ('sourceId' in effect && effect.sourceId === character.id && effect.targetId !== character.id && actsOnOther) {
    return character.characterType === CharacterType.ENEMY ? 'lunge-left' : 'lunge-right';
  }
  if (effect.targetId !== character.id || effect.effectType !== EffectType.DAMAGE_TARGET) { return undefined; }
  if (effect.ignoresBlock) { return 'poison'; }
  if ((effect.dealt ?? 0) > 0) { return 'hit'; }
  if ((effect.blocked ?? 0) > 0) { return 'blocked'; }
  return undefined;
}
