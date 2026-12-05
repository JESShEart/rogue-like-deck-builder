import {CardType, IdentifiedCard, ICard} from '../engine/battle/ICard';
import {effectLines} from './cardLook';
import Icon from './icon.component';

/** Card tooltips sit beside the card so they never cover it. */
const BESIDE_CARD = {anchor: '.card', place: 'side'} as const;
import {tip} from './tooltip';

/** The printed side of a card: cost, name, and one icon row per effect. */
export default function CardFace({card}: {card: ICard | IdentifiedCard}) {
  return (
    <>
      <div className='card-cost'>{card.cost}</div>
      <div className='card-name'>{card.name}</div>
      <div className='card-text'>
        {effectLines(card).map((line, i) => (
          <div
            key={i}
            className={`card-effect card-effect-${line.theme}`}
            // a status gets the same explanation as its chip on a character, under the card's own sentence
            {...(line.help ? tip(line.help, line.sentence, BESIDE_CARD) : tip(line.sentence, undefined, BESIDE_CARD))}
          >
            <span className='card-effect-icon' aria-hidden='true'><Icon name={line.icon}/></span>
            <span className='card-effect-amount' aria-hidden='true'>{line.amount}</span>
            <span className='card-effect-label' aria-hidden='true'>{line.label}</span>
            <span className='visually-hidden'>{line.sentence}</span>
          </div>
        ))}
      </div>
      <div className='card-kind'>{card.cardType === CardType.TARGETED ? <><Icon name='target'/> Target an enemy</> : 'Play anywhere'}</div>
    </>
  );
}
