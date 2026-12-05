import {CardType, IdentifiedCard, ICard} from '../engine/battle/ICard';
import {EffectType} from '../engine/battle/IEffect';
import {STATUS_LABEL} from './statusLabels';

function describe(card: ICard): string[] {
  return card.effectList.map((effect) => {
    switch (effect.effectType) {
      case EffectType.DAMAGE_TARGET:
        return `Deal ${effect.amount} damage.`;
      case EffectType.BLOCK_TARGET:
        return `Gain ${effect.amount} block.`;
      case EffectType.HEAL_TARGET:
        return `Heal ${effect.amount}.`;
      case EffectType.APPLY_STATUS:
        return `Apply ${effect.amount} ${STATUS_LABEL[effect.status]}.`;
      case EffectType.DRAW_EFFECT:
        return 'Draw a card.';
      default:
        return '';
    }
  }).filter((line) => line);
}

/** The printed side of a card: cost, name, rules text. */
export default function CardFace({card}: {card: ICard | IdentifiedCard}) {
  return (
    <>
      <div className='card-cost'>{card.cost}</div>
      <div className='card-name'>{card.name}</div>
      <div className='card-text'>
        {describe(card).map((line, i) => <div key={i}>{line}</div>)}
      </div>
      <div className='card-kind'>{card.cardType === CardType.TARGETED ? 'Target an enemy' : 'Play anywhere'}</div>
    </>
  );
}
