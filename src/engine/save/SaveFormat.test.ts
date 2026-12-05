import {ALL_CARDS, REWARD_POOL, strike} from '../data/Cards';
import {HEROES} from '../data/Heroes';
import {RunScreen} from '../run/IRun';
import RunService from '../run/RunService';
import {fromSave, SAVE_VERSION, summarize, toSave} from './SaveFormat';

const roundTrip = (data: unknown) => fromSave(JSON.parse(JSON.stringify(data)));

describe('save format', () => {
  it('every card has its own name, so saves can find cards by name', () => {
    expect(new Set(ALL_CARDS.map((c) => c.name)).size).toBe(ALL_CARDS.length);
  });

  it('round-trips a run through JSON', () => {
    const run = {...RunService.create(7, HEROES[0], 'Ada'), rewardChoices: REWARD_POOL.slice(0, 3), screen: RunScreen.REWARD};
    const loaded = roundTrip(toSave(run, 1234))!;
    expect(loaded.savedAt).toBe(1234);
    expect(loaded.run).toEqual(run);
    // cards come back as the game's own cards, not copies
    expect(loaded.run.deck[0]).toBe(strike);
  });

  it('stores cards by name and the version number', () => {
    const save = toSave(RunService.create(1), 0);
    expect(save.version).toBe(SAVE_VERSION);
    expect(save.run.deck).toContain('Strike');
  });

  it('drops cards that no longer exist', () => {
    const save = toSave(RunService.create(1), 0);
    const loaded = roundTrip({...save, run: {...save.run, deck: [...save.run.deck, 'Retired Card']}})!;
    expect(loaded.run.deck).toHaveLength(10);
  });

  it('refuses broken data and saves from a newer game version', () => {
    const save = toSave(RunService.create(1), 0);
    expect(fromSave(undefined)).toBeUndefined();
    expect(fromSave('nonsense')).toBeUndefined();
    expect(roundTrip({...save, version: SAVE_VERSION + 1})).toBeUndefined();
    expect(roundTrip({...save, version: 0})).toBeUndefined();
    expect(roundTrip({...save, run: {...save.run, heroId: 'nobody'}})).toBeUndefined();
    expect(roundTrip({...save, run: {...save.run, map: {floors: []}}})).toBeUndefined();
    expect(roundTrip({...save, run: {...save.run, screen: 'SHOP'}})).toBeUndefined();
  });

  it('summarizes a run for its save slot', () => {
    const run = {...RunService.create(1, HEROES[0], 'Ada'), health: 40, path: ['0-0', '1-1']};
    expect(summarize(run)).toEqual({
      deckSize: 10, floor: 2, floors: run.map.floors.length, health: 40, heroName: 'Ada', maxHealth: 70, screen: RunScreen.MAP,
    });
  });
});
