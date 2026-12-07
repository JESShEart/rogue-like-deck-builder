import {CardType, CHILL_COST, costOf, IdentifiedCard, ICard} from '../engine/battle/ICard';
import {findHero} from '../engine/data/Heroes';
import CardTitle from './card-title.component';
import {amountText, cardKeywords, effectLines, hitsEveryEnemy, hitsEveryEnemyInPart, hitsRandomEnemies, ICardContext} from './cardLook';
import Icon from './icon.component';

/** Card tooltips sit beside the card so they never cover it. */
const BESIDE_CARD = {anchor: '.card', place: 'side'} as const;
import {tip} from './tooltip';

/** How the card is played, at the foot of the card. */
function cardKind(card: ICard) {
  if (card.cardType === CardType.TARGETED) { return <><Icon name='target'/> Target an enemy</>; }
  if (hitsEveryEnemy(card)) { return <strong>Hits every enemy</strong>; }
  return hitsRandomEnemies(card) ? <strong>Hits random enemies</strong> : 'Play anywhere';
}

interface IProps {
  card: ICard | IdentifiedCard;
  /** In a fight: what scaling cards count and the hero's statuses, so the card shows its real numbers. */
  context?: ICardContext;
}

/**
 * The printed side of a card: cost, name, and one icon row per effect. A class
 * card's frame is in its hero's color with a gem at the top, and a rare card has a gold frame
 * and a gold "Rare" mark.
 */
export default function CardFace({card, context}: IProps) {
  const hero = findHero(card.heroClass);
  const markEveryEnemy = hitsEveryEnemyInPart(card);
  return (
    <>
      {'chilled' in card && card.chilled
        ? (
          <div className='card-cost card-cost-chilled' {...tip(`Costs ${CHILL_COST} more this turn.`, 'Chilled', BESIDE_CARD)}>
            {costOf(card)}
          </div>
        )
        : <div className='card-cost'>{card.cost}</div>}
      {hero && (
        <span
          className='card-class-gem'
          {...tip(`Only the ${hero.title} finds this card.`, `${hero.title} card`, BESIDE_CARD)}
        />
      )}
      <CardTitle name={card.name}/>
      <div className='card-text'>
        {effectLines(card, context).map((line, i) => (
          <div
            key={i}
            className={`card-effect card-effect-${line.theme}`}
            // a status gets the same explanation as its chip on a character, under the card's own sentence
            {...(line.help ? tip(line.help, line.sentence, BESIDE_CARD) : tip(line.sentence, undefined, BESIDE_CARD))}
          >
            <span className='card-effect-icon' aria-hidden='true'><Icon name={line.icon}/></span>
            {line.amount !== undefined && (
              <span className='card-effect-amount' aria-hidden='true'>
                {amountText(line)}
                {line.times !== undefined && <span className='card-effect-times'>×{line.times}</span>}
              </span>
            )}
            <span className='card-effect-label' aria-hidden='true'>{line.label}</span>
            {markEveryEnemy && line.everyEnemy && <span className='card-effect-scope' aria-hidden='true'>every enemy</span>}
            <span className='visually-hidden'>{line.sentence}</span>
          </div>
        ))}
        {cardKeywords(card).map((keyword) => (
          <div key={keyword.label} className='card-keyword' {...tip(keyword.help, keyword.label, BESIDE_CARD)}>
            <Icon name={keyword.icon}/> {keyword.label}
          </div>
        ))}
      </div>
      {card.rarity === 'rare' && (
        <div className='card-rarity' {...tip('Stronger than most cards. Elite fights offer one.', 'Rare card', BESIDE_CARD)}>
          <Icon name='rare'/> Rare
        </div>
      )}
      <div className='card-kind'>{cardKind(card)}</div>
    </>
  );
}
