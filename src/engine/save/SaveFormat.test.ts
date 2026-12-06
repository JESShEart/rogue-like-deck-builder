import {ALL_CARDS, FIGHTER_CARDS as REWARD_POOL, strike} from '../data/Cards';
import {HEROES} from '../data/Heroes';
import {NodeType, RunScreen} from '../run/IRun';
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
    const run = {...RunService.create(1, HEROES[0], 'Ada'), gold: 35, health: 40, path: ['0-0', '1-1']};
    expect(summarize(run)).toEqual({
      deckSize: 10, floor: 2, floors: run.map.floors.length, gold: 35, health: 40,
      heroClass: 'Fighter', heroId: 'fighter', heroName: 'Ada', maxHealth: 80, screen: RunScreen.MAP,
    });
  });

  it('gives a version 1 save backgrounds for its fights, the same each time it loads', () => {
    const save = toSave(RunService.create(4), 0);
    const floors = save.run.map.floors.map((floor) => floor.map((node) => ({...node, background: undefined})));
    const v1 = {...save, run: {...save.run, map: {floors}}, version: 1};
    const loaded = roundTrip(v1)!;
    const fights = loaded.run.map.floors.flat().filter((n) => n.type !== NodeType.REST);
    expect(fights.every((n) => n.background)).toBe(true);
    expect(roundTrip(v1)!.run.map).toEqual(loaded.run.map);
  });

  it('moves a battle robot run from an older save to the fighter, keeping its name', () => {
    const save = toSave(RunService.create(4, HEROES[0], 'Phoenix'), 0);
    const loaded = roundTrip({...save, run: {...save.run, heroId: 'phoenix'}, version: 2})!;
    expect(loaded.run.heroId).toBe('fighter');
    expect(loaded.run.heroName).toBe('Phoenix');
    expect(roundTrip({...save, run: {...save.run, heroId: 'rogue'}, version: 2})!.run.heroId).toBe('rogue');
  });

  it('carries a run saved in a drone swarm over to the cogwisp swarm', () => {
    const save = toSave(RunService.create(4), 0);
    const loaded = roundTrip({...save, run: {...save.run, encounterName: 'Drone swarm'}, version: 3})!;
    expect(loaded.run.encounterName).toBe('Cogwisp swarm');
    expect(roundTrip({...save, run: {...save.run, encounterName: 'Ambush'}, version: 3})!.run.encounterName).toBe('Ambush');
  });

  it('gives a run from before gold an empty purse', () => {
    const save = toSave(RunService.create(4), 0);
    const before = {...save.run, gold: undefined};
    expect(roundTrip({...save, run: before, version: 4})!.run.gold).toBe(0);
    expect(roundTrip({...save, run: before})).toBeUndefined();
  });
});
