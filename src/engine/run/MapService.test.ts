import {NodeType} from './IRun';
import {backgroundPool, isBattleBackground, SHARED_BACKGROUNDS, SHARED_FLOORS} from '../data/Backgrounds';
import {BOUNTIES} from '../data/Bounties';
import {assignBackgrounds, FLOORS_BEFORE_BOSS, findNode, generateMap} from './MapService';

describe('generateMap', () => {
  it('is the same for the same seed and differs between seeds', () => {
    expect(generateMap(5)).toEqual(generateMap(5));
    expect(generateMap(5)[0]).not.toEqual(generateMap(6)[0]);
  });

  for (let seed = 1; seed <= 50; seed++) {
    it(`has a sound layout for seed ${seed}`, () => {
      const [{floors}] = generateMap(seed);
      expect(floors).toHaveLength(FLOORS_BEFORE_BOSS + 1);
      floors.slice(0, -1).forEach((floor) => {
        expect(floor.length).toBeGreaterThanOrEqual(2);
        expect(floor.length).toBeLessThanOrEqual(4);
      });
      expect(floors[0].every((n) => n.type === NodeType.BATTLE)).toBe(true);
      expect(floors[1].every((n) => n.type === NodeType.BATTLE)).toBe(true);
      expect(floors[FLOORS_BEFORE_BOSS - 1].every((n) => n.type === NodeType.REST)).toBe(true);
      expect(floors[FLOORS_BEFORE_BOSS]).toHaveLength(1);
      expect(floors[FLOORS_BEFORE_BOSS][0].type).toBe(NodeType.BOSS);

      floors.forEach((floor, f) => {
        if (f === floors.length - 1) { return; }
        // every node has a way forward
        floor.forEach((node) => {
          expect(node.next.length).toBeGreaterThan(0);
          node.next.forEach((id) => expect(findNode({floors}, id)!.floor).toBe(f + 1));
        });
        // every node on the next floor can be reached
        const reached = new Set(floor.flatMap((n) => n.next));
        expect(reached.size).toBe(floors[f + 1].length);
      });
    });
  }

  it('gives every fight a background from its pool, and rest stops none', () => {
    for (let seed = 1; seed <= 50; seed++) {
      generateMap(seed)[0].floors.flat().forEach((node) => {
        if (node.type === NodeType.REST) {
          expect(node.background).toBeUndefined();
        } else {
          expect(isBattleBackground(node.background)).toBe(true);
          expect(backgroundPool(node)).toContain(node.background);
        }
      });
    }
  });

  it('puts a map\'s first battles in the shared places, and the rest in its bounty\'s places and arenas', () => {
    const places = {boss: 'frozen-throne', elite: 'frozen-yard', fights: ['frozen-cathedral', 'snowfield']} as const;
    const nodes = generateMap(11, places)[0].floors.flat();
    const where = (keep: (n: typeof nodes[number]) => boolean) => [...new Set(nodes.filter(keep).map((n) => n.background))].sort();
    expect(where((n) => n.type === NodeType.BOSS)).toEqual(['frozen-throne']);
    expect(where((n) => n.type === NodeType.ELITE)).toEqual(['frozen-yard']);
    expect(where((n) => n.type === NodeType.BATTLE && n.floor >= SHARED_FLOORS)).toEqual(['frozen-cathedral', 'snowfield']);
    const early = where((n) => n.floor < SHARED_FLOORS);
    expect(early.length).toBeGreaterThan(0);
    early.forEach((id) => expect(SHARED_BACKGROUNDS).toContain(id));
  });

  it('puts rest stops in the bounty\'s camp, and leaves them without one when it has none', () => {
    const nodes = generateMap(11, {rest: 'bog-camp'})[0].floors.flat().filter((n) => n.type === NodeType.REST);
    expect(nodes.length).toBeGreaterThan(0);
    nodes.forEach((n) => expect(n.background).toBe('bog-camp'));
    expect(backgroundPool({type: NodeType.REST, floor: 5})).toEqual([]);
  });

  it('keeps elites and the boss in their own arenas, even on the shared floors', () => {
    const places = {boss: 'witch-den', elite: 'war-camp', fights: ['swamp']} as const;
    expect(backgroundPool({type: NodeType.ELITE, floor: 0}, places)).toEqual(['war-camp']);
    expect(backgroundPool({type: NodeType.BOSS, floor: 0}, places)).toEqual(['witch-den']);
    expect(backgroundPool({type: NodeType.ELITE, floor: 0}, {fights: ['swamp']})).toEqual(['swamp']);
  });

  it('gives every bounty places of its own, apart from the shared ones and each other\'s', () => {
    const own = BOUNTIES.flatMap(({places}) => (places ? [...places.fights ?? [], places.elite, places.boss, places.rest] : []))
      .filter((id) => id !== undefined);
    expect(own.length).toBeGreaterThan(0);
    expect(own.filter((id) => SHARED_BACKGROUNDS.includes(id))).toEqual([]);
    expect(new Set(own).size).toBe(own.length);
  });

  it('deals fight backgrounds without repeats until the pool runs out', () => {
    const fights = generateMap(3)[0].floors.flat().filter((n) => n.type === NodeType.BATTLE || n.type === NodeType.ELITE);
    const poolSize = SHARED_BACKGROUNDS.length;
    const first = fights.slice(0, poolSize).map((n) => n.background);
    expect(new Set(first).size).toBe(first.length);
  });

  it('keeps backgrounds a map already has', () => {
    const [map] = generateMap(9);
    expect(assignBackgrounds(map, 1234)).toEqual(map);
  });
});
