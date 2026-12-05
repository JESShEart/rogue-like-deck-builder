import {defend, secondWind, shieldBash, strike, sunder, toxicDart} from '../engine/data/Cards';
import {cardClass, cardTheme, effectLines} from './cardLook';

describe('cardLook', () => {
  it('themes a card by its first effect', () => {
    expect(cardTheme(strike)).toBe('attack');
    expect(cardTheme(defend)).toBe('defend');
    expect(cardTheme(toxicDart)).toBe('debuff');
    expect(cardTheme(secondWind)).toBe('defend');
    expect(cardTheme(shieldBash)).toBe('attack');
  });

  it('builds class names with the theme', () => {
    expect(cardClass(strike)).toBe('card card-attack');
    expect(cardClass(defend, 'card-ghost')).toBe('card card-defend card-ghost');
  });

  it('gives each effect an icon row and a full sentence', () => {
    expect(effectLines(sunder).map(({icon, amount, label, sentence}) => ({icon, amount, label, sentence}))).toEqual([
      {icon: 'attack', amount: 8, label: 'damage', sentence: 'Deal 8 damage.'},
      {icon: 'vulnerable', amount: 2, label: 'Vulnerable', sentence: 'Apply 2 Vulnerable.'},
    ]);
    expect(effectLines(secondWind).map((line) => line.sentence)).toEqual(['Gain 4 block.', 'Draw a card.']);
  });
});
