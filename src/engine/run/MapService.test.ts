import {NodeType} from './IRun';
import {backgroundPool, isBattleBackground} from '../data/Backgrounds';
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
          expect(backgroundPool(node.type)).toContain(node.background);
        }
      });
    }
  });

  it('puts a map\'s fights in its bounty\'s places: its pool for battles, its arenas for elites and the boss', () => {
    const places = {boss: 'frozen-throne', elite: 'frozen-yard', fights: ['frozen-cathedral', 'snowfield']} as const;
    const nodes = generateMap(11, places)[0].floors.flat();
    const where = (type: NodeType) => [...new Set(nodes.filter((n) => n.type === type).map((n) => n.background))].sort();
    expect(where(NodeType.BOSS)).toEqual(['frozen-throne']);
    expect(where(NodeType.ELITE)).toEqual(['frozen-yard']);
    expect(where(NodeType.BATTLE)).toEqual(['frozen-cathedral', 'snowfield']);
  });

  it('keeps every bounty\'s own places out of the usual pools', () => {
    const usual = [NodeType.BATTLE, NodeType.ELITE, NodeType.BOSS].flatMap((type) => backgroundPool(type));
    const own = BOUNTIES.flatMap(({places}) => (places ? [places.boss, places.elite] : [])).filter((id) => id !== undefined);
    expect(own.length).toBeGreaterThan(0);
    expect(own.filter((id) => usual.includes(id))).toEqual([]);
    expect(usual).not.toContain('frozen-cathedral');
  });

  it('deals fight backgrounds without repeats until the pool runs out', () => {
    const fights = generateMap(3)[0].floors.flat().filter((n) => n.type === NodeType.BATTLE || n.type === NodeType.ELITE);
    const poolSize = backgroundPool(NodeType.BATTLE).length;
    const first = fights.slice(0, poolSize).map((n) => n.background);
    expect(new Set(first).size).toBe(first.length);
  });

  it('keeps backgrounds a map already has', () => {
    const [map] = generateMap(9);
    expect(assignBackgrounds(map, 1234)).toEqual(map);
  });
});
