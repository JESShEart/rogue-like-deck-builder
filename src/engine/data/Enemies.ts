import {CharacterType, IEnemyCharacter, IEnemyIntent} from '../battle/ICharacter';
import {EffectType} from '../battle/IEffect';
import {StatusType} from '../battle/IStatus';
import {bogCurse} from './Cards';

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

export const raider = enemy('Raider', 24, [
  attack('Slash', 6),
  {name: 'Jab and Cover', effectList: [
    {amount: 3, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.BLOCK_TARGET},
  ]},
]);

export const brute = enemy('Brute', 34, [
  guard('Brace', 6),
  attack('Crush', 10),
]);

export const stinger = enemy('Stinger', 18, [
  {name: 'Sting', effectList: [
    {amount: 2, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
  attack('Bite', 5),
]);

export const hexer = enemy('Hexer', 26, [
  {name: 'Curse', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
    {amount: 5, effectType: EffectType.BLOCK_TARGET},
  ]},
  attack('Bolt', 7),
  {name: 'Expose', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
  ]},
]);

/** A little flying clockwork orb with a spark in its heart. */
export const cogwisp = enemy('Cogwisp', 12, [
  attack('Spark', 4),
  guard('Brass Plating', 3),
]);

/** The Overlord's hounds, loosed on his scorched lands: quick and frail, they bite twice and hunt in packs. */
export const hellhound = enemy('Hellhound', 18, [
  {name: 'Savage Bite', effectList: [
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
  ]},
  {name: 'Howl', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
    {amount: 4, effectType: EffectType.BLOCK_TARGET},
  ]},
]);

/** A young Hellhound the Overlord calls to his side. Weaker than a grown one, and it flees when he falls. */
export const hellpup = enemy('Hellpup', 12, [
  attack('Bite', 4),
  {name: 'Snap', effectList: [
    {amount: 2, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.DAMAGE_TARGET},
  ]},
]);

/** Risen from the Bog Witch's swamp: slow and tough, with a bite that festers. */
export const zombie = enemy('Zombie', 32, [
  attack('Lurch', 7),
  {name: 'Rotten Bite', effectList: [
    {amount: 4, effectType: EffectType.DAMAGE_TARGET},
    {amount: 3, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
  {name: 'Grasp', effectList: [
    {amount: 5, effectType: EffectType.DAMAGE_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
]);

/** A frost-rimed skeleton of the Frost Giant's lands, with a shield and an icy sword. */
export const skeleton = enemy('Skeleton', 22, [
  guard('Bone Guard', 6),
  attack('Rusted Blade', 8),
  {name: 'Rime Slash', effectList: [
    {amount: 3, effectType: EffectType.DAMAGE_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.CHILL},
  ]},
]);

/** Calls in Raiders, who fight on even if the Warlord falls. Only once a fight. */
export const warlord = enemy('Warlord', 70, [
  {name: 'Rally', effectList: [
    {amount: 10, effectType: EffectType.BLOCK_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.VULNERABLE},
  ]},
  {name: 'Call to Arms', once: true, effectList: [
    {amount: 1, effectType: EffectType.SUMMON, enemy: raider},
  ]},
  attack('Cleave', 14),
  {name: 'Hamstring', effectList: [
    {amount: 6, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
]);

/** Opens every round of his moves by calling a pair of Hellpups, who flee when he falls. */
export const overlord = enemy('Overlord', 100, [
  {name: 'Call the Swarm', effectList: [
    {amount: 2, effectType: EffectType.SUMMON, enemy: hellpup, boundToSummoner: true},
    {amount: 8, effectType: EffectType.BLOCK_TARGET},
  ]},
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

/**
 * Holds his ground in the swamp and regenerates every turn, unless the hero hits him hard
 * enough in one go. Swings a ship's anchor on a chain.
 */
export const mireTroll: IEnemyCharacter = {
  ...enemy('Mire Troll', 80, [
    {name: 'Wallow', effectList: [
      {amount: 10, effectType: EffectType.BLOCK_TARGET},
    ]},
    attack('Anchor Swing', 14),
    {name: 'Mud Slam', effectList: [
      {amount: 7, effectType: EffectType.DAMAGE_TARGET},
      {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
    ]},
  ]),
  statuses: {[StatusType.REGENERATE]: 6},
};

/** Wears the hero down: poison, and curses shuffled into the draw pile, so the fight drags on. */
export const bogWitch = enemy('Bog Witch', 120, [
  {name: 'Bog Curse', effectList: [
    {amount: 2, card: bogCurse, effectType: EffectType.ADD_TO_DRAW_PILE},
    {amount: 8, effectType: EffectType.BLOCK_TARGET},
  ]},
  {name: 'Miasma', effectList: [
    {amount: 5, effectType: EffectType.DAMAGE_TARGET},
    {amount: 4, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
  attack('Lantern Lash', 12),
  {name: 'Rotting Touch', effectList: [
    {amount: 6, effectType: EffectType.DAMAGE_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.POISON},
  ]},
]);

/** Drifts on a frozen wind and chills the hero's hand, so their cards cost more. */
export const iceWraith = enemy('Ice Wraith', 64, [
  {name: 'Frost Touch', effectList: [
    {amount: 6, effectType: EffectType.DAMAGE_TARGET},
    {amount: 1, effectType: EffectType.APPLY_STATUS, status: StatusType.CHILL},
  ]},
  attack('Reap', 11),
  {name: 'Grave Chill', effectList: [
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.CHILL},
    {amount: 6, effectType: EffectType.BLOCK_TARGET},
  ]},
]);

/** Every other turn he raises heavy armor, then swings his ice hammer for a huge blow. */
export const frostGiant = enemy('Frost Giant', 110, [
  guard('Ice Armor', 14),
  attack('Glacier Smash', 22),
  {name: 'Hoarfrost', effectList: [
    {amount: 14, effectType: EffectType.BLOCK_TARGET},
    {amount: 2, effectType: EffectType.APPLY_STATUS, status: StatusType.WEAK},
  ]},
  attack('Avalanche', 26),
]);
