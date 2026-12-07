import {NodeType} from '../run/IRun';

/**
 * Battle backgrounds, by id. The id is what a run saves; the picture for each
 * id lives in user-interface/backgrounds/<id>.webp.
 */
export const BATTLE_BACKGROUNDS = [
  'field', 'desert', 'seaside', 'castletown', 'snowfield', 'swamp', 'cave',
  'graveyard', 'dungeon', 'volcano', 'throneroom', 'void', 'witch-den', 'frozen-throne', 'frozen-yard',
  'frozen-cathedral',
] as const;

export type BattleBackground = typeof BATTLE_BACKGROUNDS[number];

/** Where fights on a map take place, unless its bounty names its own places. */
export const FIGHT_BACKGROUNDS: readonly BattleBackground[] = [
  'field', 'desert', 'seaside', 'castletown', 'snowfield', 'swamp', 'cave', 'graveyard', 'dungeon', 'volcano',
];

/** Grander places for a boss, unless its bounty names its arena. */
export const BOSS_BACKGROUNDS: readonly BattleBackground[] = ['throneroom', 'void'];

/**
 * Where a bounty's fights take place: the backgrounds its map deals to battles and elites,
 * and the one arena for its elites or its boss. Each left out falls back to the usual pool.
 */
export interface IPlaces {
  readonly fights?: readonly BattleBackground[];
  readonly elite?: BattleBackground;
  readonly boss?: BattleBackground;
}

/** Which backgrounds a fight on this kind of node can use, on a map with these places. Rest stops have none. */
export function backgroundPool(type: NodeType, places: IPlaces = {}): readonly BattleBackground[] {
  const fights = places.fights ?? FIGHT_BACKGROUNDS;
  switch (type) {
    case NodeType.BOSS:
      return places.boss ? [places.boss] : BOSS_BACKGROUNDS;
    case NodeType.ELITE:
      return places.elite ? [places.elite] : fights;
    case NodeType.BATTLE:
      return fights;
    default:
      return [];
  }
}

export const isBattleBackground = (value: unknown): value is BattleBackground =>
  (BATTLE_BACKGROUNDS as readonly unknown[]).includes(value);
