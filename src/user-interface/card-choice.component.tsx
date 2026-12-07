import {useRef} from 'react';
import {ICard} from '../engine/battle/ICard';
import CardFace from './card-face.component';
import './card-choice.component.css';
import {cardClass} from './cardLook';
import {pickSound} from './sound';
import {useModal} from './useModal';

interface IProps {
  readonly cards: readonly ICard[];
  readonly onChoose: (index: number) => void;
}

/**
 * Pick one of a few cards in the middle of a fight, such as Bag of Tricks. It's a modal
 * that can't be closed: the battle waits for the pick. The cards are the same one-off
 * buttons as a fight's reward cards.
 */
export default function CardChoice({cards, onChoose}: IProps) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, {quiet: true});
  return (
    <div ref={ref} className='card-choice' role='dialog' aria-modal='true' aria-label='Pick a trick'>
      <h2 className='card-choice-title'>Pick a trick</h2>
      <p className='card-choice-help'>It goes into your hand. Tricks are Ethereal: gone once they leave your hand.</p>
      <div className='card-choice-cards'>
        {cards.map((card, i) => (
          // eslint-disable-next-line no-restricted-syntax -- one-off: a reward card
          <button key={i} className='reward-card' onClick={() => { pickSound(); onChoose(i); }}>
            <div className={cardClass(card)}><CardFace card={card}/></div>
          </button>
        ))}
      </div>
    </div>
  );
}
