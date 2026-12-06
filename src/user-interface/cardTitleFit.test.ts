import {fitTitle, TITLE_MAX_SIZE, TITLE_MIN_SIZE} from './cardTitleFit';

// a rough font: each letter is 0.6 of the font size wide
const width = (text: string) => (size: number) => text.length * size * 0.6;

describe('fitTitle', () => {
  it('keeps a short name at full size', () => {
    expect(fitTitle(width('Ward'), width('Ward'), 80)).toEqual({size: TITLE_MAX_SIZE, wrap: false});
  });

  it('shrinks a longer name until it fits on one line', () => {
    const fit = fitTitle(width('Foresight'), width('Foresight'), 85);
    expect(fit.wrap).toBe(false);
    expect(fit.size).toBeLessThan(TITLE_MAX_SIZE);
    expect(fit.size).toBeGreaterThanOrEqual(TITLE_MIN_SIZE);
    expect(width('Foresight')(fit.size)).toBeLessThanOrEqual(85);
  });

  it('wraps only when even the smallest size is too wide, as large as its longest word allows', () => {
    const fit = fitTitle(width('Chain Lightning'), width('Lightning'), 90);
    expect(fit.wrap).toBe(true);
    expect(fit.size).toBeGreaterThan(TITLE_MIN_SIZE);
    expect(width('Lightning')(fit.size)).toBeLessThanOrEqual(90);
    expect(fitTitle(width('Supercalifragilistic'), width('Supercalifragilistic'), 40)).toEqual({size: TITLE_MIN_SIZE, wrap: true});
  });
});
