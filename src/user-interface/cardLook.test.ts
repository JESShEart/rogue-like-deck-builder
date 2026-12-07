import {StatusType} from '../engine/battle/IStatus';
import {
  arrowStorm, chainLightning, defend, delayedBlast, flurry, foresight, keenEdge, secondWind, sharpen, shieldBash, shieldSlam,
  shoot, strike, sunder, toxicDart, twinShot, ward, bagOfTricks, TRICKS, vanish,
} from '../engine/data/Cards';
import {cardClass, cardKeywords, cardTheme, effectLines, ETHEREAL, EXHAUST, hitsEveryEnemy, hitsRandomEnemies, UNIQUE} from './cardLook';
import {statusHelp} from './statusLabels';

describe('cardLook', () => {
  it('themes a card by its first effect', () => {
    expect(cardTheme(strike)).toBe('attack');
    expect(cardTheme(defend)).toBe('defend');
    expect(cardTheme(toxicDart)).toBe('debuff');
    expect(cardTheme(secondWind)).toBe('defend');
    expect(cardTheme(shieldBash)).toBe('attack');
  });

  it('builds class names with the theme', () => {
    expect(cardClass(strike)).toBe('card card-attack card-class card-class-fighter');
    expect(cardClass(defend, 'card-ghost')).toBe('card card-defend card-class card-class-fighter card-ghost');
    expect(cardClass(secondWind)).toBe('card card-defend');
    expect(cardClass(keenEdge)).toBe('card card-attack card-rare');
    expect(cardClass(arrowStorm)).toBe('card card-attack card-rare card-class card-class-rogue');
  });

  it('gives each effect an icon row and a full sentence', () => {
    expect(effectLines(sunder).map(({icon, amount, label, sentence}) => ({icon, amount, label, sentence}))).toEqual([
      {icon: 'attack', amount: 8, label: 'damage', sentence: 'Deal 8 damage.'},
      {icon: 'vulnerable', amount: 2, label: 'Vulnerable', sentence: 'Apply 2 Vulnerable.'},
    ]);
    expect(effectLines(sunder)[1].help).toBe('Takes 50% more damage from attacks. Lasts 2 turns of its own.');
    expect(effectLines(sunder)[0].help).toBeUndefined();
    expect(effectLines(secondWind).map((line) => line.sentence)).toEqual(['Gain 4 block.', 'Draw a card.']);
  });
});

describe('class flavor', () => {
  const line = (card: Parameters<typeof effectLines>[0], context?: Parameters<typeof effectLines>[1]) => {
    const {icon, amount, label, sentence, times} = effectLines(card, context)[0];
    return {amount, icon, label, sentence, times};
  };

  it('gives the flavored basics their own words, with the same numbers and the standard icons', () => {
    expect(line(shoot)).toEqual({amount: 6, icon: 'attack', label: 'damage', sentence: 'Loose an arrow for 6 damage.', times: undefined});
    expect(line(ward)).toMatchObject({amount: 5, icon: 'block', label: 'block'});
    expect(line(strike)).toMatchObject({icon: 'attack', sentence: 'Deal 6 damage.'});
  });

  it('folds repeated hits into one row, with the status each hit applies under it', () => {
    expect(effectLines(arrowStorm)).toHaveLength(2);
    expect(line(arrowStorm)).toMatchObject({amount: 3, icon: 'attack', times: 4});
    expect(effectLines(arrowStorm)[1]).toMatchObject({amount: 1, icon: 'poison', label: 'Poison per hit'});
    expect(effectLines(twinShot).map((l) => [l.amount, l.label, l.times])).toEqual([[3, 'damage', 2], [1, 'Poison per hit', undefined]]);
    expect(effectLines(arrowStorm, {block: 0, cardsPlayed: 0})[0].sentence).toBe('Deal 3 damage to a random enemy, 4 times.');
    expect(hitsRandomEnemies(arrowStorm)).toBe(true);
    expect(hitsRandomEnemies(twinShot)).toBe(false);
  });

  it('shows Sharpen, and adds it to every hit in a fight', () => {
    expect(effectLines(sharpen)[0]).toMatchObject({
      amount: 2, icon: 'sharpen', label: 'per hit', sentence: 'This turn, each hit deals 2 more damage.',
    });
    expect(line(twinShot, {block: 0, cardsPlayed: 0, sharpen: 2})).toMatchObject({amount: 5, times: 2});
    expect(line(shieldSlam, {block: 5, cardsPlayed: 0, sharpen: 2})).toMatchObject({amount: 7});
  });

  it('shows the rule for scaling damage, and the real number in a fight', () => {
    expect(line(shieldSlam)).toMatchObject({amount: undefined, label: '= block'});
    expect(line(shieldSlam, {block: 9, cardsPlayed: 0})).toMatchObject({amount: 9, label: 'damage'});
    expect(line(flurry, {block: 0, cardsPlayed: 3})).toMatchObject({amount: 9});
  });

  it('describes hit-all, Delayed Blast and Foresight', () => {
    expect(line(chainLightning)).toMatchObject({amount: 7, icon: 'attack', label: 'damage'});
    expect(effectLines(chainLightning, {block: 0, cardsPlayed: 0})[0].sentence).toBe('Deal 7 damage to every enemy.');
    expect(hitsEveryEnemy(chainLightning)).toBe(true);
    expect(hitsEveryEnemy(shoot)).toBe(false);
    expect(line(delayedBlast)).toMatchObject({
      amount: 13, icon: 'blast', label: 'next turn', sentence: 'At the start of your next turn, deal 13 damage.',
    });
    expect(effectLines(foresight).map((l) => l.icon)).toEqual(['foresight', 'draw']);
    expect(effectLines(foresight)[0].label).toBe('See next plans');
  });
});

describe('statusHelp', () => {
  it('explains each status at its amount, the same way for cards and character chips', () => {
    expect(statusHelp(StatusType.POISON, 3)).toBe('Loses 3 health at the start of its turn, then Poison goes down by 1.');
    expect(statusHelp(StatusType.WEAK, 1)).toBe('Deals 25% less damage with attacks. Lasts 1 turn of its own.');
    expect(statusHelp(StatusType.VULNERABLE, 2)).toBe('Takes 50% more damage from attacks. Lasts 2 turns of its own.');
  });

  it('shows the Trickster\'s keywords and tricks', () => {
    const rabbit = TRICKS.find((card) => card.name === 'Rabbit from a Hat')!;
    expect(cardKeywords(vanish)).toEqual([EXHAUST]);
    expect(cardKeywords(rabbit)).toEqual([ETHEREAL]);
    expect(cardKeywords(strike)).toEqual([]);
    expect(cardKeywords(foresight)).toEqual([UNIQUE]);
    expect(cardKeywords({...vanish, unique: true})).toEqual([EXHAUST, UNIQUE]);
    expect(cardClass(rabbit)).toBe('card card-skill card-class card-class-trickster card-ethereal');
    // two draws show as one line
    expect(effectLines(rabbit).map(({amount, sentence}) => ({amount, sentence}))).toEqual([{amount: 2, sentence: 'Draw 2 cards.'}]);
    expect(effectLines(bagOfTricks)[0].label).toBe('Pick 1 of 3');
    expect(effectLines(vanish)[0].sentence).toBe('Take no damage or debuffs until your next turn.');
  });
});
