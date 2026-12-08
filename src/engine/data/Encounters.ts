import {IEnemyCharacter} from '../battle/ICharacter';
import {
  bogWitch, brute, cogwisp, frostGiant, hellhound, hexer, iceWraith, mireTroll, overlord, raider, skeleton, stinger, warlord, zombie,
} from './Enemies';

/** The battle screen has room for this many enemies. */
export const MAX_ENEMIES = 3;

export interface IEncounter {
  readonly name: string;
  readonly enemies: IEnemyCharacter[];
  /** A short warning about how the fight goes, for a boss's bounty on the map. */
  readonly hint?: string;
  /** How often it comes up compared with the other fights in its pool. Left out, 1. */
  readonly weight?: number;
}

/** Fights on the first two floors: one strong enemy or two weak ones. */
export const EASY_ENCOUNTERS: IEncounter[] = [
  {name: 'Lone brute', enemies: [brute]},
  {name: 'Scouts', enemies: [raider, cogwisp]},
  {name: 'Stinger nest', enemies: [stinger, cogwisp]},
];

/** Fights further up the map: two or three enemies. */
export const NORMAL_ENCOUNTERS: IEncounter[] = [
  {name: 'Raiding party', enemies: [raider, brute]},
  {name: 'Ambush', enemies: [stinger, raider]},
  {name: 'Dark ritual', enemies: [hexer, stinger]},
  {name: 'Cogwisp swarm', enemies: [cogwisp, cogwisp, cogwisp]},
  {name: 'War band', enemies: [raider, hexer, cogwisp]},
];

/**
 * How often a bounty's own fights come up beside the shared ones. With two fights of its own
 * against the five shared ones, its signature enemy is in about 4 of every 9 of its map's fights.
 */
const SIGNATURE_WEIGHT = 2;

/** The Overlord's own fights, on his map past the easy floors: his Hellhounds, who always hunt in packs. */
export const OVERLORD_FIGHTS: IEncounter[] = [
  {name: 'Hellhound pack', enemies: [hellhound, hellhound], weight: SIGNATURE_WEIGHT},
  {name: 'Hound master', enemies: [raider, hellhound, hellhound], weight: SIGNATURE_WEIGHT},
];

/** The Bog Witch's own fights, in her swamp past the easy floors: her Zombies. */
export const BOG_WITCH_FIGHTS: IEncounter[] = [
  {name: 'Shamblers', enemies: [zombie, zombie], weight: SIGNATURE_WEIGHT},
  {name: 'Rotting bog', enemies: [zombie, stinger], weight: SIGNATURE_WEIGHT},
];

/** The Frost Giant's own fights, in his frozen lands past the easy floors: his Skeletons. */
export const FROST_GIANT_FIGHTS: IEncounter[] = [
  {name: 'Frozen dead', enemies: [skeleton, skeleton], weight: SIGNATURE_WEIGHT},
  {name: 'Bone ritual', enemies: [skeleton, hexer], weight: SIGNATURE_WEIGHT},
];

/** Every bounty's own everyday fights. Each belongs to a boss's map: see data/Bounties. */
export const BOUNTY_ENCOUNTERS: IEncounter[] = [...OVERLORD_FIGHTS, ...BOG_WITCH_FIGHTS, ...FROST_GIANT_FIGHTS];

/** The Overlord's elite: he guards the Overlord's road. */
export const THE_WARLORD: IEncounter = {name: 'The Warlord', enemies: [warlord]};

export const THE_OVERLORD: IEncounter = {name: 'The Overlord', enemies: [overlord], hint: 'Calls Hellpups to his side.'};

/** The Bog Witch's elite: he lurks on the road through her swamp. */
export const THE_MIRE_TROLL: IEncounter = {name: 'The Mire Troll', enemies: [mireTroll]};

export const THE_BOG_WITCH: IEncounter = {name: 'The Bog Witch', enemies: [bogWitch], hint: 'Poisons you and curses your deck.'};

/** The Frost Giant's elite: it haunts the pass up to his throne. */
export const THE_ICE_WRAITH: IEncounter = {name: 'The Ice Wraith', enemies: [iceWraith]};

export const THE_FROST_GIANT: IEncounter = {
  name: 'The Frost Giant', enemies: [frostGiant], hint: 'Raises heavy armor, then swings for a huge blow.',
};

/** Every elite fight. Each belongs to a boss's map: see data/Bounties. */
export const ELITE_ENCOUNTERS: IEncounter[] = [THE_WARLORD, THE_MIRE_TROLL, THE_ICE_WRAITH];

/** Every boss fight. Each is the end of a bounty: see data/Bounties. */
export const BOSS_ENCOUNTERS: IEncounter[] = [THE_OVERLORD, THE_BOG_WITCH, THE_FROST_GIANT];
