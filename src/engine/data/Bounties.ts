import {shuffled} from '../battle/Random';
import {IBountyPosting} from '../run/IRun';
import {IPlaces} from './Backgrounds';
import {
  BOG_WITCH_FIGHTS, FROST_GIANT_FIGHTS, IEncounter, OVERLORD_FIGHTS,
  THE_BOG_WITCH, THE_FROST_GIANT, THE_ICE_WRAITH, THE_MIRE_TROLL, THE_OVERLORD, THE_WARLORD,
} from './Encounters';
import {IBountyMusic} from './Music';

/**
 * A job that can be posted on the tavern's bounty board: one map, ending in its boss. The
 * elites belong to the boss's map, so a new boss brings his own. A run clears
 * every bounty on its board to win. What it pays is up to the board: see dealBoard.
 */
export interface IBounty {
  /** What a run saves to find the bounty again. */
  readonly id: string;
  readonly boss: IEncounter;
  /** The elite fights on this bounty's map. */
  readonly elites: IEncounter[];
  /**
   * Everyday fights of its own, such as its signature enemy's, dealt beside the shared ones past
   * the easy floors. Those battles are in its own places, so its own fights never leave them.
   */
  readonly fights?: IEncounter[];
  /** Where its map's fights take place after the shared first floors. Left out, the shared places. */
  readonly places?: IPlaces;
  /** What its elites and its boss fight to. Left out, the everyday battle music. */
  readonly music?: IBountyMusic;
}

/** Every bounty, each with its own boss and elite: the pool a new run's board is dealt from. */
export const BOUNTIES: IBounty[] = [
  {
    id: 'overlord-1',
    places: {
      boss: 'dark-throne', elite: 'war-camp', shop: 'roadside-shrine', rest: 'overlord-camp',
      fights: ['scorched-village', 'fortress-gate', 'dungeon', 'volcano'],
    },
    music: {elite: 'call-to-war', boss: 'army-of-darkness'},
    boss: THE_OVERLORD, elites: [THE_WARLORD], fights: OVERLORD_FIGHTS,
  },
  {
    id: 'bog-witch',
    places: {
      boss: 'witch-den', elite: 'troll-bridge', shop: 'hermits-hut', rest: 'bog-camp',
      fights: ['swamp', 'graveyard', 'fen-meadow', 'mire-cave', 'drowned-village', 'witch-grove'],
    },
    music: {elite: 'witch-kesiah', boss: 'evil-battle'},
    boss: THE_BOG_WITCH, elites: [THE_MIRE_TROLL], fights: BOG_WITCH_FIGHTS,
  },
  {
    id: 'frost-giant',
    places: {
      boss: 'frozen-throne', elite: 'frozen-yard', shop: 'hunters-lodge', rest: 'frost-camp',
      fights: ['frozen-cathedral', 'snowfield', 'ice-cave', 'frozen-lake', 'glacier-pass', 'snowbound-village'],
    },
    music: {elite: 'relic-under-the-ice', boss: 'winter-courtyard'},
    boss: THE_FROST_GIANT, elites: [THE_ICE_WRAITH], fights: FROST_GIANT_FIGHTS,
  },
];

/**
 * What the board's bounties pay, one payout to each. A new run deals them out at random, so the
 * player weighs a bigger payout against which boss they would rather face first.
 */
export const BOUNTY_PAYOUTS: readonly number[] = [100, 125, 150];

/**
 * A new run's board: as many bounties from the pool as there are payouts, each with one of the
 * payouts, both at random. Returns the postings and the next seed.
 */
export function dealBoard(seed: number, pool: readonly IBounty[] = BOUNTIES): [IBountyPosting[], number] {
  const [bounties, afterBounties] = shuffled(pool, seed);
  const [payouts, next] = shuffled(BOUNTY_PAYOUTS, afterBounties);
  const postings = bounties.slice(0, payouts.length).map((bounty, i) => ({cleared: false, gold: payouts[i], id: bounty.id}));
  return [postings, next];
}

export function findBounty(id?: string): IBounty | undefined {
  return BOUNTIES.find((bounty) => bounty.id === id);
}
