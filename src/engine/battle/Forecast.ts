import {BattleService} from './BattleService';
import IBattle, {Phase} from './IBattle';
import {EffectType} from './IEffect';
import {StatusType} from './IStatus';
import StatusService from './StatusService';

/**
 * How much health the hero stands to lose if they end their turn now. A confused enemy's
 * attacks go to a random target, so where they land isn't known until they do: they count
 * towards the worst case only.
 */
export interface IForecast {
  /** What the hero will lose whatever the confused enemies hit. */
  readonly sure: number;
  /** What the hero loses if every confused enemy's attack hits them. The same as sure when no enemy is confused. */
  readonly worst: number;
}

/** Resolves every queued and active effect at once. */
function resolveAll(battle: IBattle): IBattle {
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
}

/** Plays the enemies' turn on a copy of the battle and returns the health the hero lost. */
function healthLost(battle: IBattle): number {
  const before = battle.characterMap[battle.hero].health;
  let future = resolveAll(battle);
  future = resolveAll(BattleService.endTurn(future));
  future = resolveAll(BattleService.advanceNonPlayerPhase(future));
  const after = Math.max(0, future.characterMap[battle.hero].health);
  return Math.max(0, before - after);
}

const isConfused = (battle: IBattle, id: number) => StatusService.amount(battle.characterMap[id], StatusType.CONFUSE) > 0;

/** The battle as if no enemy were confused: every attack goes to the hero. */
function confusedAttacksHit(battle: IBattle): IBattle {
  return StatusService.clear(battle, battle.enemyList, StatusType.CONFUSE);
}

/** The battle as if every confused enemy's attacks went elsewhere: they keep their other moves. */
function confusedAttacksMiss(battle: IBattle): IBattle {
  const characterMap = {...battle.characterMap};
  BattleService.livingEnemies(battle).forEach((enemy) => {
    if (!isConfused(battle, enemy.id) || !enemy.intent) { return; }
    const effectList = enemy.intent.effectList.filter((effect) => effect.effectType !== EffectType.DAMAGE_TARGET);
    characterMap[enemy.id] = {...enemy, intent: {...enemy.intent, effectList}};
  });
  return {...battle, characterMap};
}

/**
 * How much health the hero will lose if they end their turn now: the enemies'
 * planned moves against the hero's current block, Weak, Vulnerable and anything
 * a move applies before it hits, plus the poison that ticks as the next turn
 * starts. Worked out by playing the enemies' turn on a copy of the battle, so it
 * always agrees with what really happens, apart from where confused attacks land,
 * which it doesn't give away. Undefined outside the player's turn.
 */
export function incomingDamage(battle: IBattle): IForecast | undefined {
  if (battle.phase !== Phase.PLAYER_ACTION || battle.outcome) { return undefined; }
  const worst = healthLost(confusedAttacksHit(battle));
  const anyConfused = BattleService.livingEnemies(battle).some((enemy) => isConfused(battle, enemy.id));
  return {sure: anyConfused ? healthLost(confusedAttacksMiss(battle)) : worst, worst};
}
