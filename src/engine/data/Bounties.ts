import {IEncounter, THE_OVERLORD, THE_WARLORD} from './Encounters';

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
}

/**
 * The bounties a new run finds on the board. For now all three hunt the
 * Overlord on the same kind of map, each with its own map and payout; they get
 * their own bosses as the art for them arrives.
 */
export const BOUNTIES: IBounty[] = [
  {id: 'overlord-1', boss: THE_OVERLORD, elites: [THE_WARLORD], gold: 100},
  {id: 'overlord-2', boss: THE_OVERLORD, elites: [THE_WARLORD], gold: 125},
  {id: 'overlord-3', boss: THE_OVERLORD, elites: [THE_WARLORD], gold: 150},
];

export function findBounty(id?: string): IBounty | undefined {
  return BOUNTIES.find((bounty) => bounty.id === id);
}
