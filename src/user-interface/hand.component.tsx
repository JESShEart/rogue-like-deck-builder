import {IdentifiedCard} from '../engine/battle/ICard';
import CardComponent from './card.component';
import {CardDragState} from './cardDrag';
import './hand.component.css';
import {ICardDragHandlers} from './useCardDrag';

interface IProps {
  hand: IdentifiedCard[];
  drag: CardDragState;
  handlersFor: (cardId: number) => ICardDragHandlers;
}

export default function HandComponent({hand, drag, handlersFor}: IProps) {
  return (
    <div className='hand-container'>
      <div className='hand'>
        {hand.map((card) => (
          <span
            key={card.id}
            className='card-container'
          >
            <CardComponent
              card={card}
              dragHandlers={handlersFor(card.id)}
              drag={drag && drag.cardId === card.id ? drag : undefined}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
