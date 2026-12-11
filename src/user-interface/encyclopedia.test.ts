import {StatusType} from '../engine/battle/IStatus';
import {bagOfTricks, TRICKS} from '../engine/data/Cards';
import {fighter, HEROES, heroRarePool, heroRewardPool, trickster} from '../engine/data/Heroes';
import {heroCards, KEYWORD_SECTIONS, searchCards, searchKeywords} from './encyclopedia';
import {STATUS_LABEL} from './statusLabels';

const names = (cards: {name: string}[]) => cards.map((card) => card.name);

describe('encyclopedia', () => {
  it('explains every status', () => {
    const labels = KEYWORD_SECTIONS.flatMap((section) => section.entries.map((entry) => entry.label));
    Object.values(StatusType).forEach((status) => expect(labels).toContain(STATUS_LABEL[status]));
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('lists each card a hero can hold once, by cost', () => {
    const cards = heroCards(fighter);
    expect(new Set(names(cards)).size).toBe(cards.length);
    [...fighter.deck, ...heroRewardPool(fighter), ...heroRarePool(fighter)]
      .forEach((card) => expect(names(cards)).toContain(card.name));
    const costs = cards.map((card) => card.cost);
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
  });

  it('leaves out other heroes\' class cards', () => {
    const others = HEROES.filter((hero) => hero !== fighter).flatMap((hero) => hero.cardPool);
    const fighterNames = names(heroCards(fighter));
    others.filter((card) => card.heroClass).forEach((card) => expect(fighterNames).not.toContain(card.name));
  });

  it('includes the cards a card can put in the hand, such as the Bag of Tricks\' tricks', () => {
    const cards = names(heroCards(trickster));
    expect(cards).toContain(bagOfTricks.name);
    TRICKS.forEach((trick) => expect(cards).toContain(trick.name));
  });

  it('searches keywords by name and rule, leaving out empty sections', () => {
    expect(searchKeywords('')).toEqual(KEYWORD_SECTIONS);
    const poison = searchKeywords('POISON');
    expect(poison.map((section) => section.title)).toEqual(['Statuses']);
    expect(poison[0].entries.map((entry) => entry.label)).toEqual(['Poison']);
    expect(searchKeywords('gone for the rest of the fight').flatMap((s) => s.entries.map((e) => e.label))).toEqual(['Exhaust']);
    expect(searchKeywords('zzz')).toEqual([]);
  });

  it('searches cards by name, rules and keywords', () => {
    const cards = heroCards(trickster);
    expect(names(searchCards(cards, 'bag of'))).toEqual([bagOfTricks.name]);
    expect(searchCards(cards, 'ethereal').length).toBeGreaterThanOrEqual(TRICKS.length);
    expect(names(searchCards(cards, 'confused'))).toContain('Rubber Chicken');
    expect(searchCards(cards, '  ')).toEqual(cards);
  });
});
