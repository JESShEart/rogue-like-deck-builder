import {IdentifiedCard} from '../engine/battle/ICard';
import CardComponent from './card.component';
import {CardDragState} from './cardDrag';
import './hand.component.css';
import {ICardDragHandlers, NO_DROP_ATTRIBUTE} from './useCardDrag';

interface IProps {
  hand: IdentifiedCard[];
  drag: CardDragState;
  handlersFor: (cardId: number) => ICardDragHandlers;
  isPlayable: (cardId: number) => boolean;
}

export default function HandComponent({hand, drag, handlersFor, isPlayable}: IProps) {
  return (
    <div className='hand-container'>
      <div className='hand' {...{[NO_DROP_ATTRIBUTE]: ''}}>
        {hand.map((card) => (
          <span
            key={card.id}
            className='card-container'
          >
            <CardComponent
              card={card}
              dragHandlers={handlersFor(card.id)}
              drag={drag && drag.cardId === card.id ? drag : undefined}
              playable={isPlayable(card.id)}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
