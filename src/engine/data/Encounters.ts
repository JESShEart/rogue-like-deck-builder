import {IEnemyCharacter} from '../battle/ICharacter';
import {brute, hexer, overlord, raider, stinger, warlord} from './Enemies';

export interface IEncounter {
  readonly name: string;
  readonly enemies: IEnemyCharacter[];
}

export const NORMAL_ENCOUNTERS: IEncounter[] = [
  {name: 'Raiding party', enemies: [raider, brute]},
  {name: 'Ambush', enemies: [stinger, raider]},
  {name: 'Dark ritual', enemies: [hexer, stinger]},
];

export const ELITE_ENCOUNTERS: IEncounter[] = [
  {name: 'The Warlord', enemies: [warlord]},
];

export const BOSS_ENCOUNTERS: IEncounter[] = [
  {name: 'The Overlord', enemies: [overlord]},
];
