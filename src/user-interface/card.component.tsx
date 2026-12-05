import {CardType, IdentifiedCard} from '../engine/battle/ICard';
import {EffectType} from '../engine/battle/IEffect';
import './card.component.css';
import {ICardDrag} from './cardDrag';
import {ICardDragHandlers} from './useCardDrag';

interface IProps {
  card: IdentifiedCard;
  dragHandlers: ICardDragHandlers;
  /** Set while this card is being dragged. */
  drag?: ICardDrag;
  /** False when the card costs more energy than is left, or it is not the player's turn. */
  playable?: boolean;
}

function describe(card: IdentifiedCard): string[] {
  return card.effectList.map((effect) => {
    switch (effect.effectType) {
      case EffectType.DAMAGE_TARGET:
        return `Deal ${effect.amount} damage.`;
      case EffectType.BLOCK_TARGET:
        return `Gain ${effect.amount} block.`;
      case EffectType.HEAL_TARGET:
        return `Heal ${effect.amount}.`;
      case EffectType.DRAW_EFFECT:
        return 'Draw a card.';
      default:
        return '';
    }
  }).filter((line) => line);
}

function CardFace({card}: {card: IdentifiedCard}) {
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

export default function CardComponent({card, dragHandlers, drag, playable = true}: IProps) {
  const classes = ['card'];
  if (drag) { classes.push('card-dragging'); }
  if (!playable) { classes.push('card-unplayable'); }
  return (
    <>
      <div
        className={classes.join(' ')}
        data-card-id={card.id}
        {...dragHandlers}
      >
        <CardFace card={card}/>
      </div>
      {drag && (
        <div
          className={drag.targetId !== undefined ? 'card card-ghost on-target' : 'card card-ghost'}
          style={{left: drag.x - drag.offsetX, top: drag.y - drag.offsetY}}
        >
          <CardFace card={card}/>
        </div>
      )}
    </>
  );
}
