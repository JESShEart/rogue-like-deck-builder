import {ICard} from '../battle/ICard';
import {STARTER_DECK} from './Cards';

/** A hero the player can start a run with. */
export interface IHero {
  /** Stable id stored in saves. Never change it once released. */
  readonly id: string;
  /** What kind of hero this is, shown when choosing. */
  readonly title: string;
  /** The name a new run starts with; the player can change it. */
  readonly defaultName: string;
  readonly description: string;
  readonly maxHealth: number;
  readonly deck: readonly ICard[];
}

export const phoenix: IHero = {
  deck: STARTER_DECK,
  defaultName: 'Phoenix',
  description: 'A sturdy battle robot with a simple, balanced deck of strikes and defends.',
  id: 'phoenix',
  maxHealth: 70,
  title: 'Battle robot',
};

export const HEROES: readonly IHero[] = [phoenix];

export const findHero = (id: string | undefined): IHero | undefined => HEROES.find((h) => h.id === id);
