import {NodeType} from '../run/IRun';

/**
 * Battle backgrounds, by id. The id is what a run saves; the picture for each
 * id lives in user-interface/backgrounds/<id>.webp.
 */
export const BATTLE_BACKGROUNDS = [
  'field', 'desert', 'seaside', 'castletown', 'snowfield', 'swamp', 'cave',
  'graveyard', 'dungeon', 'volcano', 'throneroom', 'void', 'witch-den', 'frozen-throne', 'frozen-yard',
] as const;

export type BattleBackground = typeof BATTLE_BACKGROUNDS[number];

/** Grander places for the boss. */
const BOSS_BACKGROUNDS: BattleBackground[] = ['throneroom', 'void'];

/** A bounty's own places for its boss or elite, named in its arenas (see data/Bounties). Never dealt to any other fight. */
const ARENA_BACKGROUNDS: BattleBackground[] = ['witch-den', 'frozen-throne', 'frozen-yard'];

/** Where a bounty's boss and elite fights take place, when they have places of their own. */
export interface IArenas {
  readonly boss?: BattleBackground;
  readonly elite?: BattleBackground;
}

/** Which backgrounds a fight on this kind of node can use. Rest stops have none. */
export function backgroundPool(type: NodeType): BattleBackground[] {
  switch (type) {
    case NodeType.BOSS:
      return BOSS_BACKGROUNDS;
    case NodeType.BATTLE:
    case NodeType.ELITE:
      return BATTLE_BACKGROUNDS.filter((id) => !BOSS_BACKGROUNDS.includes(id) && !ARENA_BACKGROUNDS.includes(id));
    default:
      return [];
  }
}

export const isBattleBackground = (value: unknown): value is BattleBackground =>
  (BATTLE_BACKGROUNDS as readonly unknown[]).includes(value);
