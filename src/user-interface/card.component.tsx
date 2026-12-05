import {IdentifiedCard} from '../engine/battle/ICard';
import './card.component.css';
import {ICardDrag} from './cardDrag';
import {ICardDragHandlers} from './useCardDrag';

interface IProps {
  card: IdentifiedCard;
  dragHandlers: ICardDragHandlers;
  /** Set while this card is being dragged. */
  drag?: ICardDrag;
}

function CardFace({card}: {card: IdentifiedCard}) {
  return (
    <>
      <div>{card.cost}</div>
      <div>{card.name}</div>
    </>
  );
}

export default function CardComponent({card, dragHandlers, drag}: IProps) {
  return (
    <>
      <div
        className={drag ? 'card card-dragging' : 'card'}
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
