import {BattleService} from './BattleService';
import IBattle, {Phase} from './IBattle';

/** Resolves every queued and active effect at once. */
function resolveAll(battle: IBattle): IBattle {
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
}

/**
 * How much health the hero will lose if they end their turn now: the enemies'
 * planned moves against the hero's current block, Weak, Vulnerable and anything
 * a move applies before it hits, plus the poison that ticks as the next turn
 * starts. Worked out by playing the enemies' turn on a copy of the battle, so it
 * always agrees with what really happens. Undefined outside the player's turn.
 */
export function incomingDamage(battle: IBattle): number | undefined {
  if (battle.phase !== Phase.PLAYER_ACTION || battle.outcome) { return undefined; }
  const before = battle.characterMap[battle.hero].health;
  let future = resolveAll(battle);
  future = resolveAll(BattleService.endTurn(future));
  future = resolveAll(BattleService.advanceNonPlayerPhase(future));
  const after = Math.max(0, future.characterMap[battle.hero].health);
  return Math.max(0, before - after);
}
