import {ICard} from '../battle/ICard';
import {ALL_CARDS} from '../data/Cards';
import {findHero, HEROES} from '../data/Heroes';
import {IRun, IRunMap, RunScreen} from '../run/IRun';
import {assignBackgrounds} from '../run/MapService';

/**
 * Bump this when the saved shape changes, and add a step to MIGRATIONS that
 * turns the previous version into the new one, so old saves keep loading.
 */
export const SAVE_VERSION = 5;

/** A run as stored: cards are kept by name, so changing a card's numbers updates old saves too. */
export type ISavedRun = Omit<IRun, 'deck' | 'rewardChoices'> & {
  readonly deck: string[];
  readonly rewardChoices?: string[];
};

export interface ISaveFile {
  readonly version: number;
  /** When the save was written, in milliseconds since 1970. */
  readonly savedAt: number;
  readonly run: ISavedRun;
}

/** What a save slot shows without opening the run. */
export interface ISaveSummary {
  readonly heroName: string;
  /** Which hero the run uses, for their crest and class color. */
  readonly heroId: string;
  /** The hero's class, such as "Fighter". */
  readonly heroClass: string;
  readonly health: number;
  readonly maxHealth: number;
  /** Floors cleared or entered so far, counting from 1. */
  readonly floor: number;
  readonly floors: number;
  readonly deckSize: number;
  readonly gold: number;
  readonly screen: RunScreen;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

type Migration = (save: Record<string, unknown>) => Record<string, unknown>;

/** MIGRATIONS[n] turns a version n save into version n + 1. */
const MIGRATIONS: {[from: number]: Migration} = {
  // version 2 gives each fight on the map a background
  1: (save) => {
    const run = save.run;
    if (!isObject(run) || !isObject(run.map) || !Array.isArray(run.map.floors)
      || !run.map.floors.every(Array.isArray) || typeof run.seed !== 'number') {
      return save;
    }
    return {...save, run: {...run, map: assignBackgrounds(run.map as unknown as IRunMap, run.seed)}, version: 2};
  },
  // version 3 retires the battle robot: its runs carry on as the fighter, keeping the name the player gave
  2: (save) => {
    const run = save.run;
    if (!isObject(run)) { return save; }
    return {...save, run: run.heroId === 'phoenix' ? {...run, heroId: 'fighter'} : run, version: 3};
  },
  // version 4 renames the Drone to the Cogwisp: a run saved in the middle of a drone swarm keeps its fight
  3: (save) => {
    const run = save.run;
    if (!isObject(run)) { return save; }
    return {...save, run: run.encounterName === 'Drone swarm' ? {...run, encounterName: 'Cogwisp swarm'} : run, version: 4};
  },
  // version 5 adds the purse: runs from before gold start with none
  4: (save) => {
    const run = save.run;
    if (!isObject(run)) { return save; }
    return {...save, run: {...run, gold: 0}, version: 5};
  },
};

const cardByName = new Map(ALL_CARDS.map((card) => [card.name, card]));
const toCards = (names: unknown): ICard[] =>
  (Array.isArray(names) ? names : [])
    .map((name) => cardByName.get(String(name)))
    .filter((card): card is ICard => card !== undefined);

export function toSave(run: IRun, savedAt: number): ISaveFile {
  return {
    run: {
      ...run,
      deck: run.deck.map((card) => card.name),
      rewardChoices: run.rewardChoices?.map((card) => card.name),
    },
    savedAt,
    version: SAVE_VERSION,
  };
}

/** Reads a save written by any version so far. Returns undefined if it can't be used. */
export function fromSave(data: unknown): {run: IRun, savedAt: number} | undefined {
  if (!isObject(data) || typeof data.version !== 'number') { return undefined; }
  // a save from a newer version of the game can't be read safely
  if (data.version < 1 || data.version > SAVE_VERSION) { return undefined; }
  let save = data;
  for (let version = data.version; version < SAVE_VERSION; version++) {
    const migrate = MIGRATIONS[version];
    if (!migrate) { return undefined; }
    save = migrate(save);
  }

  const run = save.run;
  if (!isObject(run)) { return undefined; }
  const map = run.map;
  const valid = typeof run.seed === 'number'
    && typeof run.health === 'number'
    && typeof run.gold === 'number'
    && typeof run.maxHealth === 'number'
    && typeof run.heroName === 'string'
    && HEROES.some((h) => h.id === run.heroId)
    && Object.values(RunScreen).includes(run.screen as RunScreen)
    && Array.isArray(run.path)
    && Array.isArray(run.deck)
    && isObject(map) && Array.isArray(map.floors) && map.floors.length > 0;
  if (!valid) { return undefined; }

  const rewardChoices = run.rewardChoices === undefined ? undefined : toCards(run.rewardChoices);
  return {
    run: {...(run as unknown as IRun), deck: toCards(run.deck), rewardChoices},
    savedAt: typeof save.savedAt === 'number' ? save.savedAt : 0,
  };
}

export function summarize(run: IRun): ISaveSummary {
  return {
    deckSize: run.deck.length,
    floor: run.path.length,
    floors: run.map.floors.length,
    gold: run.gold,
    health: run.health,
    heroClass: findHero(run.heroId)?.title ?? 'Hero',
    heroId: run.heroId,
    heroName: run.heroName,
    maxHealth: run.maxHealth,
    screen: run.screen,
  };
}
