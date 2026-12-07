import {IEnemyCharacter, IEnemyIntent} from '../battle/ICharacter';
import {EffectType} from '../battle/IEffect';

/** How much tougher enemies get: their health and the damage of their attacks, as multipliers. */
export interface IDifficultyTier {
  readonly health: number;
  readonly damage: number;
}

/**
 * Enemies by how many bounties the run has cleared, so they keep up with a deck that
 * has grown. It goes by the count, not by which bounty, since the player picks the order.
 * Every fight on the map scales, the elite and the boss included, and so do the enemies
 * they summon.
 */
export const DIFFICULTY_TIERS: readonly IDifficultyTier[] = [
  {health: 1, damage: 1},
  {health: 1.2, damage: 1.15},
  {health: 1.4, damage: 1.3},
];

/** The tier for a run that has cleared this many bounties. Past the last tier, the last. */
export function difficultyTier(bountiesCleared: number): number {
  return Math.min(Math.max(0, bountiesCleared), DIFFICULTY_TIERS.length - 1);
}

const scaleIntent = (intent: IEnemyIntent, tier: IDifficultyTier): IEnemyIntent => ({
  ...intent,
  effectList: intent.effectList.map((effect) => {
    switch (effect.effectType) {
      case EffectType.DAMAGE_TARGET:
        return {...effect, amount: Math.round(effect.amount * tier.damage)};
      case EffectType.SUMMON:
        return {...effect, enemy: scaleEnemy(effect.enemy, tier)};
      default:
        return effect;
    }
  }),
});

/** An enemy as it fights at a tier: more health, harder attacks, and its summons scaled the same. */
export function scaleEnemy(enemy: IEnemyCharacter, tier: IDifficultyTier): IEnemyCharacter {
  if (tier.health === 1 && tier.damage === 1) { return enemy; }
  return {
    ...enemy,
    health: Math.round(enemy.health * tier.health),
    intents: enemy.intents?.map((intent) => scaleIntent(intent, tier)),
    maxHealth: Math.round(enemy.maxHealth * tier.health),
  };
}
