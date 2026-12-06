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
}

export type IStatusMap = {
  readonly [status in StatusType]?: number;
};
