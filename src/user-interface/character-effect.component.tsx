import {EffectType, IStatusEffect, ITargetedAmountEffect} from '../engine/battle/IEffect';
import './character-effect.component.css';
import {STATUS_ICON} from './statusLabels';

interface IProps {
  effect: ITargetedAmountEffect | IStatusEffect;
}

interface IPopUp {
  className: string;
  icon: string;
  amount: number;
  /** A smaller second line, such as how much block soaked up. */
  note?: string;
}

/** What to float over a character when an effect lands on them. */
function popUpFor(effect: ITargetedAmountEffect | IStatusEffect): IPopUp {
  switch (effect.effectType) {
    case EffectType.DAMAGE_TARGET: {
      const amount = effect.dealt ?? effect.amount;
      const note = effect.blocked ? `🛡 ${effect.blocked} blocked` : undefined;
      return effect.ignoresBlock
        ? {amount, className: 'poison', icon: STATUS_ICON.POISON}
        : {amount, className: 'damage', icon: '⚔', note};
    }
    case EffectType.HEAL_TARGET:
      return {amount: effect.dealt ?? effect.amount, className: 'heal', icon: '✚'};
    case EffectType.BLOCK_TARGET:
      return {amount: effect.amount, className: 'block-gain', icon: '🛡'};
    case EffectType.APPLY_STATUS:
      return {amount: effect.amount, className: 'status', icon: STATUS_ICON[effect.status]};
  }
}

export default function CharacterEffectComponent({effect}: IProps) {
  const popUp = popUpFor(effect);
  return (
    <div className='effect-container'>
      <div className={`effect-amount ${popUp.className}`}>
        <span className='effect-icon'>{popUp.icon}</span>{popUp.amount}
        {popUp.note && <div className='effect-note'>{popUp.note}</div>}
      </div>
    </div>
  );
}
