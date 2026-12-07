export enum StatusType {
  /** Takes 50% more damage from attacks. Counts down at the end of its owner's turn. */
  VULNERABLE = 'VULNERABLE',
  /** Deals 25% less damage with attacks. Counts down at the end of its owner's turn. */
  WEAK = 'WEAK',
  /** Loses this much health at the start of its owner's turn, ignoring block, then goes down by 1. */
  POISON = 'POISON',
  /** Takes this much damage at the start of the hero's next turn, then it is gone. From Delayed Blast. */
  BLAST = 'BLAST',
  /** Each of its attacks deals this much more damage per hit, until the end of its turn. From Sharpen. */
  SHARPEN = 'SHARPEN',
  /**
   * Each of its attacks hits a random target: the hero, another enemy or itself. Its block and
   * other moves are unchanged. Counts down at the end of its owner's turn. From the Trickster.
   */
  CONFUSE = 'CONFUSE',
  /**
   * Takes no damage at all, and no statuses from anyone else, until the hero's next turn starts,
   * then it is gone. Statuses already on it stay. From Vanish.
   */
  VANISH = 'VANISH',
  /**
   * Each of its attacks deals this much more damage per hit. Goes down by 1 at the end of its
   * owner's turn, so it wears off unless the Brawler keeps drinking. From Ale.
   */
  DRUNK = 'DRUNK',
}

export type IStatusMap = {
  readonly [status in StatusType]?: number;
};
