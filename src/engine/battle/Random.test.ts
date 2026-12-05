import {nextInt, nextRandom, shuffled} from './Random';

describe('Random', () => {
  it('gives the same number for the same seed', () => {
    expect(nextRandom(42)).toEqual(nextRandom(42));
  });

  it('gives numbers between 0 and 1 and moves the seed on', () => {
    let seed = 7;
    const seen = new Set<number>();
    for (let i = 0; i < 1000; i++) {
      const [value, next] = nextRandom(seed);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
      expect(next).not.toBe(seed);
      seen.add(value);
      seed = next;
    }
    expect(seen.size).toBe(1000);
  });

  it('picks whole numbers in range', () => {
    let seed = 3;
    const counts = [0, 0, 0];
    for (let i = 0; i < 3000; i++) {
      const [value, next] = nextInt(seed, 3);
      counts[value]++;
      seed = next;
    }
    counts.forEach((count) => expect(count).toBeGreaterThan(800));
  });

  it('shuffles without losing or changing cards, and repeats for the same seed', () => {
    const cards = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const [first, seedAfter] = shuffled(cards, 99);
    expect([...first].sort((a, b) => a - b)).toEqual(cards);
    expect(first).not.toEqual(cards);
    expect(shuffled(cards, 99)).toEqual([first, seedAfter]);
    expect(shuffled(cards, 100)[0]).not.toEqual(first);
    expect(cards).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
});
