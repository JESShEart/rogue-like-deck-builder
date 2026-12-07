import {IEnemyCharacter} from '../battle/ICharacter';
import {bogWitch, brute, cogwisp, frostGiant, hexer, iceWraith, mireTroll, overlord, raider, stinger, warlord} from './Enemies';

/** The battle screen has room for this many enemies. */
export const MAX_ENEMIES = 3;

export interface IEncounter {
  readonly name: string;
  readonly enemies: IEnemyCharacter[];
  /** A short warning about how the fight goes, for a boss's bounty on the map. */
  readonly hint?: string;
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

/** The Overlord's elite: he guards the Overlord's road. */
export const THE_WARLORD: IEncounter = {name: 'The Warlord', enemies: [warlord]};

export const THE_OVERLORD: IEncounter = {name: 'The Overlord', enemies: [overlord], hint: 'Calls Cogwisps to his side.'};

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
