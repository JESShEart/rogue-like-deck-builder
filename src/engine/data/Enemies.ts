import {CharacterType, IEnemyCharacter, IEnemyIntent} from '../battle/ICharacter';
import {EffectType} from '../battle/IEffect';
import {StatusType} from '../battle/IStatus';

const attack = (name: string, amount: number): IEnemyIntent =>
  ({name, effectList: [{amount, effectType: EffectType.DAMAGE_TARGET}]});
const guard = (name: string, amount: number): IEnemyIntent =>
  ({name, effectList: [{amount, effectType: EffectType.BLOCK_TARGET}]});

const enemy = (name: string, health: number, intents: IEnemyIntent[]): IEnemyCharacter => ({
  characterType: CharacterType.ENEMY,
  health,
  intents,
  maxHealth: health,
  name,
});

export const raider = enemy('Raider', 30, [
  attack('Slash', 7),
  {name: 'Jab and Cover', effectList: [
    {amount: 3, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.BLOCK_TARGET},
  ]},
]);

export const brute = enemy('Brute', 44, [
  guard('Brace', 8),
  attack('Crush', 13),
]);

export const stinger = enemy('Stinger', 26, [
  {name: 'Sting', effectList: [
    {amount: 3, effectType: EffectType.DAMAGE_TARGET},
    {amount: 3, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
  attack('Bite', 6),
]);

export const hexer = enemy('Hexer', 32, [
  {name: 'Curse', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
    {amount: 6, effectType: EffectType.BLOCK_TARGET},
  ]},
  attack('Bolt', 8),
  {name: 'Expose', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
    {amount: 5, effectType: EffectType.DAMAGE_TARGET},
  ]},
]);

export const warlord = enemy('Warlord', 80, [
  {name: 'Rally', effectList: [
    {amount: 12, effectType: EffectType.BLOCK_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
  ]},
  attack('Cleave', 16),
  {name: 'Hamstring', effectList: [
    {amount: 7, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
]);

export const overlord = enemy('Overlord', 100, [
  {name: 'Fortify', effectList: [
    {amount: 12, effectType: EffectType.BLOCK_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
  attack('Annihilate', 18),
  {name: 'Venom Spray', effectList: [
    {amount: 8, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
  {name: 'Double Strike', effectList: [
    {amount: 7, effectType: EffectType.DAMAGE_TARGET},
    {amount: 7, effectType: EffectType.DAMAGE_TARGET},
  ]},
]);
