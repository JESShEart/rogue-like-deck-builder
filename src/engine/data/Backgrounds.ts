import {IMapNode, NodeType} from '../run/IRun';

/**
 * Backgrounds for the map's places, battles and rest stops alike, by id. The id is what a run
 * saves; the picture for each id lives in user-interface/backgrounds/<id>.webp.
 */
export const BATTLE_BACKGROUNDS = [
  'field', 'desert', 'seaside', 'castletown', 'snowfield', 'swamp', 'cave',
  'graveyard', 'dungeon', 'volcano', 'throneroom', 'void', 'witch-den', 'frozen-throne', 'frozen-yard',
  'frozen-cathedral', 'scorched-village', 'fortress-gate', 'war-camp', 'dark-throne',
  'mire-cave', 'fen-meadow', 'drowned-village', 'witch-grove', 'troll-bridge',
  'ice-cave', 'frozen-lake', 'glacier-pass', 'snowbound-village', 'forest-road', 'hill-path', 'river-ford',
  'overlord-camp', 'bog-camp', 'frost-camp',
] as const;

export type BattleBackground = typeof BATTLE_BACKGROUNDS[number];

/**
 * How many floors at the start of every map hold everyday battles, in the shared places.
 * Elites and rest stops begin after them, and from there on a map's battles are in its bounty's own places.
 */
export const SHARED_FLOORS = 2;

/** Everyday places that belong to no bounty: where every map's first battles take place. */
export const SHARED_BACKGROUNDS: readonly BattleBackground[] = [
  'field', 'desert', 'seaside', 'castletown', 'cave', 'forest-road', 'hill-path', 'river-ford',
];

/** Grander places for a boss, unless its bounty names its arena. */
export const BOSS_BACKGROUNDS: readonly BattleBackground[] = ['throneroom', 'void'];

/**
 * A bounty's own places: the backgrounds its map deals to battles past the shared floors,
 * the arenas for its elites and its boss, and the camp for its rest stops. Elites without an
 * arena fight in its places. Fights left out fall back to the shared places or the grand boss
 * places; rest stops without a camp have no background, and show the tavern.
 */
export interface IPlaces {
  readonly fights?: readonly BattleBackground[];
  readonly elite?: BattleBackground;
  readonly boss?: BattleBackground;
  readonly rest?: BattleBackground;
}

/**
 * Which backgrounds this node can use, on a map with these places. Battles on the shared
 * floors use the shared places; elites, the boss and rest stops always use their own.
 */
export function backgroundPool(node: Pick<IMapNode, 'type' | 'floor'>, places: IPlaces = {}): readonly BattleBackground[] {
  const fights = places.fights ?? SHARED_BACKGROUNDS;
  switch (node.type) {
    case NodeType.BOSS:
      return places.boss ? [places.boss] : BOSS_BACKGROUNDS;
    case NodeType.ELITE:
      return places.elite ? [places.elite] : fights;
    case NodeType.BATTLE:
      return node.floor < SHARED_FLOORS ? SHARED_BACKGROUNDS : fights;
    case NodeType.REST:
      return places.rest ? [places.rest] : [];
    default:
      return [];
  }
}

export const isBattleBackground = (value: unknown): value is BattleBackground =>
  (BATTLE_BACKGROUNDS as readonly unknown[]).includes(value);
