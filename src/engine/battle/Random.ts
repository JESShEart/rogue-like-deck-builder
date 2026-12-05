/**
 * A small seeded random number generator (mulberry32).
 *
 * The seed lives in the battle state, so every random result is part of the
 * battle's history: going back in time and replaying gives the same shuffle.
 */
export function nextRandom(seed: number): [number, number] {
  const nextSeed = (seed + 0x6D2B79F5) | 0;
  let t = nextSeed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [value, nextSeed];
}

/** Returns a whole number from 0 up to (but not including) max, and the next seed. */
export function nextInt(seed: number, max: number): [number, number] {
  const [value, nextSeed] = nextRandom(seed);
  return [Math.floor(value * max), nextSeed];
}

/** Fisher-Yates shuffle. Returns a new array and the next seed. */
export function shuffled<T>(items: readonly T[], seed: number): [T[], number] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const [j, next] = nextInt(seed, i + 1);
    seed = next;
    [result[i], result[j]] = [result[j], result[i]];
  }
  return [result, seed];
}
