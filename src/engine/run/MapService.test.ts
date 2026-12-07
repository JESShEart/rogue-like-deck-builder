import {NodeType} from './IRun';
import {backgroundPool, isBattleBackground} from '../data/Backgrounds';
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

  it('keeps a boss\'s own arena out of every other fight', () => {
    expect([NodeType.BATTLE, NodeType.ELITE, NodeType.BOSS].some((type) => backgroundPool(type).includes('witch-den'))).toBe(false);
    const [map] = generateMap(3, 'witch-den');
    const nodes = map.floors.flat();
    expect(nodes.filter((n) => n.background === 'witch-den').map((n) => n.type)).toEqual([NodeType.BOSS]);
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
