import {BattleBackground} from './Backgrounds';
import {IEncounter, THE_BOG_WITCH, THE_MIRE_TROLL, THE_OVERLORD, THE_WARLORD} from './Encounters';

/**
 * A job posted on the tavern's bounty board: one map, ending in its boss. The
 * elites belong to the boss's map, so a new boss brings his own. A run clears
 * every bounty on the board to win.
 */
export interface IBounty {
  /** What a run saves to find the bounty again. */
  readonly id: string;
  readonly boss: IEncounter;
  /** The elite fights on this bounty's map. */
  readonly elites: IEncounter[];
  /** Gold paid for clearing it. */
  readonly gold: number;
  /** Where the boss is fought. Left out, the map picks one of the grand boss backgrounds. */
  readonly arena?: BattleBackground;
}

/**
 * The bounties a new run finds on the board. The third hunts the Overlord again
 * until its own boss's art arrives.
 */
export const BOUNTIES: IBounty[] = [
  {id: 'overlord-1', boss: THE_OVERLORD, elites: [THE_WARLORD], gold: 100},
  {arena: 'witch-den', id: 'bog-witch', boss: THE_BOG_WITCH, elites: [THE_MIRE_TROLL], gold: 125},
  {id: 'overlord-3', boss: THE_OVERLORD, elites: [THE_WARLORD], gold: 150},
];

export function findBounty(id?: string): IBounty | undefined {
  return BOUNTIES.find((bounty) => bounty.id === id);
}
