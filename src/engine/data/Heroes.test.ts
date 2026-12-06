import {ALL_CARDS, REWARD_POOL} from './Cards';
import {findHero, HEROES, heroRewardPool, IHero} from './Heroes';

it('has the fighter, rogue and sorceress', () => {
  expect(HEROES.map((h) => h.id)).toEqual(['fighter', 'rogue', 'sorceress']);
  expect(HEROES.map((h) => h.defaultName)).toEqual(['Fiona', 'Rowan', 'Seraphina']);
  expect(findHero('rogue')?.title).toBe('Rogue');
  expect(findHero('nobody')).toBeUndefined();
});

it('keeps every hero card findable by saves', () => {
  const names = new Set(ALL_CARDS.map((c) => c.name));
  HEROES.flatMap((h) => [...h.deck, ...h.cardPool, ...h.unlockableCards])
    .forEach((card) => expect(names).toContain(card.name));
});

it('adds only the unlocked cards to a hero reward pool', () => {
  const [extra, other] = REWARD_POOL;
  const hero: IHero = {...HEROES[0], cardPool: REWARD_POOL.slice(2), unlockableCards: [extra, other]};
  expect(heroRewardPool(hero)).toEqual(REWARD_POOL.slice(2));
  expect(heroRewardPool(hero, [extra.name])).toEqual([...REWARD_POOL.slice(2), extra]);
});
