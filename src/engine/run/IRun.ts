import {ICard} from '../battle/ICard';

export enum NodeType {
  BATTLE = 'BATTLE',
  ELITE = 'ELITE',
  REST = 'REST',
  BOSS = 'BOSS',
}

export interface IMapNode {
  readonly id: string;
  readonly floor: number;
  readonly column: number;
  readonly type: NodeType;
  /** Ids of the nodes on the next floor this node leads to. */
  readonly next: string[];
  /** Background id for a fight on this node (see data/Backgrounds). Rest stops have none. */
  readonly background?: string;
}

export interface IRunMap {
  /** Floor 0 is where the run starts; the last floor is the boss. */
  readonly floors: IMapNode[][];
}

export enum RunScreen {
  MAP = 'MAP',
  BATTLE = 'BATTLE',
  REWARD = 'REWARD',
  /** At a rest stop, choosing to heal or to remove a card. */
  REST = 'REST',
  WON = 'WON',
  LOST = 'LOST',
}

/** Everything about a run outside of a single battle. Every change makes a new object. */
export interface IRun {
  /** Which hero the run started with. */
  readonly heroId: string;
  /** The name the player gave the hero. */
  readonly heroName: string;
  /** Seed for the next random result in the run (map, encounters, rewards, battle shuffles). */
  readonly seed: number;
  readonly health: number;
  readonly maxHealth: number;
  readonly deck: ICard[];
  /** Coins in the hero's purse. */
  readonly gold: number;
  readonly map: IRunMap;
  /** The node the player is on, or undefined before the first choice. */
  readonly currentNodeId?: string;
  /** Every node visited so far, in order. */
  readonly path: string[];
  readonly screen: RunScreen;
  /** Name of the encounter being fought, while on the battle screen. */
  readonly encounterName?: string;
  /** Seed the current battle starts from. */
  readonly battleSeed?: number;
  /** Cards offered after a won fight. */
  readonly rewardChoices?: ICard[];
  /** Gold the fight just won paid out, shown with its card choices. */
  readonly rewardGold?: number;
  /** A short note for the player, such as how much a rest healed. */
  readonly message?: string;
}
