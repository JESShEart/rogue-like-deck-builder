import {CharacterType, IdentifiedCharacter} from '../engine/battle/ICharacter';
import {EffectType} from '../engine/battle/IEffect';
import {StatusType} from '../engine/battle/IStatus';
import {characterMotion} from './characterMotion';

const hero = {id: 1, characterType: CharacterType.HERO} as IdentifiedCharacter;
const enemy = {id: 2, characterType: CharacterType.ENEMY} as IdentifiedCharacter;
const strike = {effectType: EffectType.DAMAGE_TARGET, amount: 6, sourceId: 1, targetId: 2} as const;

describe('characterMotion', () => {
  it('lunges the attacker toward its target', () => {
    expect(characterMotion(hero, strike)).toBe('lunge-right');
    expect(characterMotion(enemy, {...strike, sourceId: 2, targetId: 1})).toBe('lunge-left');
    expect(characterMotion(enemy, {effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK, amount: 1, sourceId: 2, targetId: 1}))
      .toBe('lunge-left');
  });

  it('keeps self-only effects such as block still', () => {
    expect(characterMotion(hero, {effectType: EffectType.BLOCK_TARGET, amount: 5, sourceId: 1, targetId: 1})).toBeUndefined();
  });

  it('shakes on direct damage, flashes a shield when block took it all, and pulses for poison', () => {
    expect(characterMotion(enemy, {...strike, dealt: 6, blocked: 0})).toBe('hit');
    expect(characterMotion(enemy, {...strike, dealt: 0, blocked: 6})).toBe('blocked');
    expect(characterMotion(enemy, {effectType: EffectType.DAMAGE_TARGET, amount: 3, targetId: 2, ignoresBlock: true, dealt: 3}))
      .toBe('poison');
  });

  it('does nothing for characters the effect does not involve', () => {
    expect(characterMotion({...enemy, id: 3}, {...strike, dealt: 6})).toBeUndefined();
    expect(characterMotion(hero, undefined)).toBeUndefined();
  });
});
