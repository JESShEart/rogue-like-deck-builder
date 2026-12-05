import {EffectType, IStatusEffect, ITargetedAmountEffect} from '../engine/battle/IEffect';
import './character-effect.component.css';
import {STATUS_ICON} from './statusLabels';

interface IProps {
  effect: ITargetedAmountEffect | IStatusEffect;
}

function className(effect: ITargetedAmountEffect | IStatusEffect): string {
  switch (effect.effectType) {
    case EffectType.DAMAGE_TARGET:
      return effect.ignoresBlock ? 'effect-amount poison' : 'effect-amount damage';
    case EffectType.HEAL_TARGET:
      return 'effect-amount heal';
    case EffectType.BLOCK_TARGET:
      return 'effect-amount block-gain';
    case EffectType.APPLY_STATUS:
      return 'effect-amount status';
  }
}

export default function CharacterEffectComponent({effect}: IProps) {
  return (
    <div className='effect-container'>
      <div className={className(effect)}>
        {effect.effectType === EffectType.APPLY_STATUS ? `${STATUS_ICON[effect.status]}${effect.amount}` : effect.amount}
      </div>
    </div>
  );
}
