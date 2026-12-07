import {IArenas} from './Backgrounds';
import {
  IEncounter, THE_BOG_WITCH, THE_FROST_GIANT, THE_ICE_WRAITH, THE_MIRE_TROLL, THE_OVERLORD, THE_WARLORD,
} from './Encounters';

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
  /** Where the boss and the elites are fought. Each left out is dealt from the usual backgrounds. */
  readonly arenas?: IArenas;
}

/** The bounties a new run finds on the board, each with its own boss and elite. */
export const BOUNTIES: IBounty[] = [
  {id: 'overlord-1', boss: THE_OVERLORD, elites: [THE_WARLORD], gold: 100},
  {arenas: {boss: 'witch-den'}, id: 'bog-witch', boss: THE_BOG_WITCH, elites: [THE_MIRE_TROLL], gold: 125},
  {arenas: {boss: 'frozen-throne', elite: 'frozen-yard'}, id: 'frost-giant', boss: THE_FROST_GIANT, elites: [THE_ICE_WRAITH], gold: 150},
];

export function findBounty(id?: string): IBounty | undefined {
  return BOUNTIES.find((bounty) => bounty.id === id);
}
