import {ICard} from '../engine/battle/ICard';
import {EffectType} from '../engine/battle/IEffect';
import {StatusType} from '../engine/battle/IStatus';
import {heroRarePool, heroRewardPool, IHero} from '../engine/data/Heroes';
import {cardKeywords, CHILLED, CURSE, effectLines, ETHEREAL, EXHAUST, FLIP, IKeyword, RARE, TEAMWORK, UNIQUE} from './cardLook';
import {groupDeck} from './deckGroups';
import {BLOCK_HELP, STATUS_ICON, STATUS_LABEL, statusRule} from './statusLabels';

/** A heading in the encyclopedia's keywords, and the words under it. */
export interface IKeywordSection {
  readonly title: string;
  readonly entries: readonly IKeyword[];
}

const BLOCK: IKeyword = {help: BLOCK_HELP, icon: 'block', label: 'Block'};

const ENERGY: IKeyword = {
  help: 'Spent to play cards: each card\'s cost is in its top corner. It fills back up when your turn starts.',
  icon: 'energy',
  label: 'Energy',
};

const PLAN: IKeyword = {
  help: 'What an enemy will do on its turn, shown over it. Point at a plan to see what it does to you.',
  icon: 'target',
  label: 'Plan',
};

const FORESIGHT: IKeyword = {
  help: 'Shows what each enemy plans for the turn after next too, for the rest of the fight.',
  icon: 'foresight',
  label: 'Foresight',
};

const STATUSES: IKeyword[] = Object.values(StatusType).map((status) => ({
  help: statusRule(status),
  icon: STATUS_ICON[status],
  label: STATUS_LABEL[status],
}));

/**
 * Every word the game uses for its rules, so a player can look one up mid-fight. Each says the same as
 * the tooltip where the word appears, as it comes from the same place.
 */
export const KEYWORD_SECTIONS: readonly IKeywordSection[] = [
  {entries: [BLOCK, ENERGY, PLAN, FORESIGHT], title: 'Fighting'},
  {entries: STATUSES, title: 'Statuses'},
  {entries: [EXHAUST, ETHEREAL, UNIQUE, CURSE, RARE, CHILLED, FLIP, TEAMWORK], title: 'Card words'},
];

/** Cards that playing one of these cards can put in the hand, such as the tricks out of the Bag of Tricks. */
const pickedFrom = (cards: readonly ICard[]): ICard[] => cards.flatMap((card) => card.effectList
  .flatMap((effect) => (effect.effectType === EffectType.CHOOSE_CARD ? effect.from : [])));

/**
 * Every card the hero can hold in a run, once each, by cost: their starting deck, every card a fight
 * can offer them, and the cards those can put in the hand. Cards nothing has unlocked are left out.
 */
export function heroCards(hero: IHero): ICard[] {
  const cards = [...hero.deck, ...heroRewardPool(hero), ...heroRarePool(hero)];
  return uniqueCards([...cards, ...pickedFrom(cards)]);
}

/** One of each card, by cost and then name. */
export const uniqueCards = (cards: readonly ICard[]): ICard[] => groupDeck(cards, 'cost').map((group) => group.card);

const matches = (query: string, ...texts: string[]) => {
  const words = query.trim().toLowerCase();
  return !words || texts.some((text) => text.toLowerCase().includes(words));
};

/** The keyword sections with only the words whose name or rule has the search in it, leaving out emptied sections. */
export function searchKeywords(query: string): IKeywordSection[] {
  return KEYWORD_SECTIONS
    .map((section) => ({...section, entries: section.entries.filter((entry) => matches(query, entry.label, entry.help))}))
    .filter((section) => section.entries.length > 0);
}

/** The cards whose name, rules or keywords have the search in it, so "poison" finds every card that poisons. */
export function searchCards(cards: readonly ICard[], query: string): ICard[] {
  return cards.filter((card) => matches(
    query,
    card.name,
    ...effectLines({...card, flavor: undefined}).map((line) => line.sentence),
    ...cardKeywords(card).map((keyword) => keyword.label),
  ));
}
