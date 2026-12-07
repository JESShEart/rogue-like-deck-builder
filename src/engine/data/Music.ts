import {NodeType} from '../run/IRun';

/**
 * Battle music, by id. The track for each id lives in
 * user-interface/music/battle-<id>.mp3, credited in its CREDITS.md.
 */
export const BATTLE_MUSIC = [
  'heartfelt', 'call-to-war', 'army-of-darkness', 'witch-kesiah', 'evil-battle', 'relic-under-the-ice', 'winter-courtyard',
] as const;

export type BattleMusic = typeof BATTLE_MUSIC[number];

/** What everyday battles play, and any fight whose bounty names no music of its own. */
export const EVERYDAY_BATTLE_MUSIC: BattleMusic = 'heartfelt';

/** A bounty's own music for its elites and its boss. Each left out plays the everyday battle music. */
export interface IBountyMusic {
  readonly elite?: BattleMusic;
  readonly boss?: BattleMusic;
}

/** The music for a fight on a node of this type, on a bounty's map with this music. */
export function battleMusic(type: NodeType | undefined, music: IBountyMusic = {}): BattleMusic {
  switch (type) {
    case NodeType.ELITE:
      return music.elite ?? EVERYDAY_BATTLE_MUSIC;
    case NodeType.BOSS:
      return music.boss ?? EVERYDAY_BATTLE_MUSIC;
    default:
      return EVERYDAY_BATTLE_MUSIC;
  }
}
