import {useEffect, useRef} from 'react';
import IBattle, {BattleOutcome} from '../engine/battle/IBattle';
import {EffectType, IEffect} from '../engine/battle/IEffect';
import {blockSound, defeatSound, drawSound, hitSound, victorySound} from './sound';

export type EffectSound = 'hit' | 'block' | 'draw';

/**
 * The sound for an effect as it plays: a hit for damage that got through, a
 * clank for damage block soaked up or for gaining block. Poison and other
 * effects stay quiet for now.
 */
export function effectSound(effect?: IEffect): EffectSound | undefined {
  if (!effect) { return undefined; }
  // each card drawn is its own short step, so draws come out staggered
  if (effect.effectType === EffectType.DRAW_EFFECT) { return 'draw'; }
  if (effect.effectType === EffectType.BLOCK_TARGET) { return 'block'; }
  if (effect.effectType !== EffectType.DAMAGE_TARGET || effect.ignoresBlock) { return undefined; }
  if ((effect.dealt ?? 0) > 0) { return 'hit'; }
  if ((effect.blocked ?? 0) > 0) { return 'block'; }
  return undefined;
}

/**
 * Plays the battle's sounds as effects resolve and when it ends. Nothing plays
 * while time traveling, so stepping through history stays quiet.
 */
export function useBattleSounds(battle: IBattle, showOutcome: boolean, timeTraveling: boolean): void {
  const {activeEffect} = battle;
  const stepCount = battle.effectLog.length;
  useEffect(() => {
    if (timeTraveling) { return; }
    const sound = effectSound(activeEffect);
    // damage lands as the attacker's lunge reaches its target
    if (sound === 'hit') { hitSound(0.12); }
    if (sound === 'draw') { drawSound(); }
    if (sound === 'block') { blockSound(activeEffect?.effectType === EffectType.DAMAGE_TARGET ? 0.12 : 0); }
  // the step count matters too: the five opening draws share one effect object
  }, [activeEffect, stepCount, timeTraveling]);

  // once per showing of the outcome screen: rewinding hides it, so a replayed
  // ending (perhaps a different one) gets its own fanfare
  const played = useRef(false);
  useEffect(() => {
    if (!showOutcome) { played.current = false; return; }
    if (played.current) { return; }
    played.current = true;
    if (battle.outcome === BattleOutcome.WON) { victorySound(); } else { defeatSound(); }
  }, [showOutcome, battle.outcome]);
}
