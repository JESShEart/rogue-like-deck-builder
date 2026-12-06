import {ICard} from '../battle/ICard';
import {REWARD_POOL, STARTER_DECK} from './Cards';

/** A hero the player can start a run with. */
export interface IHero {
  /** Stable id stored in saves. Never change it once released. */
  readonly id: string;
  /** What kind of hero this is, shown when choosing. */
  readonly title: string;
  /**
   * Names offered when this hero is picked, one at random; the player can change it.
   * The first is the fallback when a run is started without a name.
   */
  readonly defaultNames: readonly string[];
  readonly description: string;
  readonly maxHealth: number;
  /** The deck a run starts with. */
  readonly deck: readonly ICard[];
  /** Cards this hero can be offered after a won fight from the start. */
  readonly cardPool: readonly ICard[];
  /**
   * Cards that join the hero's reward pool once unlocked. Nothing unlocks them yet;
   * this is where class cards go when they are added.
   */
  readonly unlockableCards: readonly ICard[];
}

/*
 * For now every hero shares one starter deck and one reward pool. Give a hero its
 * own deck or cards by pointing these fields at new lists. Any new card must also
 * be added to ALL_CARDS in Cards.ts so saves can find it again.
 */

export const fighter: IHero = {
  cardPool: REWARD_POOL,
  deck: STARTER_DECK,
  defaultNames: ['Fiona', 'Greta', 'Brynn', 'Hilde', 'Kara'],
  description: 'A sword fighter who meets every blow head on.',
  id: 'fighter',
  maxHealth: 70,
  title: 'Fighter',
  unlockableCards: [],
};

export const rogue: IHero = {
  cardPool: REWARD_POOL,
  deck: STARTER_DECK,
  defaultNames: ['Rowan', 'Wren', 'Jace', 'Corin', 'Finn'],
  description: 'A quick archer who strikes from the shadows.',
  id: 'rogue',
  maxHealth: 70,
  title: 'Rogue',
  unlockableCards: [],
};

export const sorceress: IHero = {
  cardPool: REWARD_POOL,
  deck: STARTER_DECK,
  defaultNames: ['Seraphina', 'Sable', 'Lyra', 'Mira', 'Nyssa'],
  description: 'A spellcaster who bends battle to her will.',
  id: 'sorceress',
  maxHealth: 70,
  title: 'Sorceress',
  unlockableCards: [],
};

export const HEROES: readonly IHero[] = [fighter, rogue, sorceress];

/**
 * One of the hero's default names, chosen at random. Never the name the field already
 * shows, so picking the same hero again offers a new one.
 */
export function randomDefaultName(hero: IHero, current = '', random: () => number = Math.random): string {
  const names = hero.defaultNames.filter((n) => n !== current);
  const pool = names.length ? names : hero.defaultNames;
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}

export const findHero = (id: string | undefined): IHero | undefined => HEROES.find((h) => h.id === id);

/**
 * The cards a hero can be offered after a fight: their pool plus whichever of
 * their unlockable cards (by name) the player has unlocked.
 */
export function heroRewardPool(hero: IHero, unlocked: readonly string[] = []): ICard[] {
  return [...hero.cardPool, ...hero.unlockableCards.filter((card) => unlocked.includes(card.name))];
}
