import {nextInt, shuffled} from '../battle/Random';
import {backgroundPool, IArenas} from '../data/Backgrounds';
import {IMapNode, IRunMap, NodeType} from './IRun';

/** Floors before the boss. The last of them is always a rest stop. */
export const FLOORS_BEFORE_BOSS = 6;

const nodeId = (floor: number, column: number) => `${floor}-${column}`;

function pickType(floor: number, roll: number): NodeType {
  if (floor === 0) { return NodeType.BATTLE; }
  if (floor === FLOORS_BEFORE_BOSS - 1) { return NodeType.REST; }
  if (floor >= 2 && roll < 20) { return NodeType.ELITE; }
  if (floor >= 2 && roll < 40) { return NodeType.REST; }
  return NodeType.BATTLE;
}

/**
 * Node i of a floor with `from` nodes leads to the nodes of the next floor
 * (with `to` nodes) that cover the same share of the width. Every node gets at
 * least one path forward and every node on the next floor can be reached.
 */
function connections(i: number, from: number, to: number): number[] {
  const first = Math.floor((i * to) / from);
  const last = Math.max(first, Math.ceil(((i + 1) * to) / from) - 1);
  return Array.from({length: last - first + 1}, (_, k) => first + k);
}

/** Where a node's fight takes place when its bounty has an arena for that kind of fight. */
function arenaFor(type: NodeType, arenas: IArenas): string | undefined {
  switch (type) {
    case NodeType.BOSS:
      return arenas.boss;
    case NodeType.ELITE:
      return arenas.elite;
    default:
      return undefined;
  }
}

/**
 * Builds a map of floors with two to four choices each, ending in one boss. The boss and
 * elite fights take place in the arenas given; the rest get backgrounds dealt at random.
 * Returns the next seed too.
 */
export function generateMap(seed: number, arenas: IArenas = {}): [IRunMap, number] {
  const startSeed = seed;
  const sizes: number[] = [];
  for (let floor = 0; floor < FLOORS_BEFORE_BOSS; floor++) {
    const [extra, next] = nextInt(seed, 3);
    seed = next;
    sizes.push(2 + extra);
  }
  sizes.push(1);

  const types: NodeType[][] = sizes.map((size, floor) => Array.from({length: size}, () => {
    if (floor === sizes.length - 1) { return NodeType.BOSS; }
    const [roll, next] = nextInt(seed, 100);
    seed = next;
    return pickType(floor, roll);
  }));

  const floors: IMapNode[][] = sizes.map((size, floor) => Array.from({length: size}, (_, column) => ({
    background: arenaFor(types[floor][column], arenas),
    column,
    floor,
    id: nodeId(floor, column),
    next: floor + 1 < sizes.length
      ? connections(column, size, sizes[floor + 1]).map((c) => nodeId(floor + 1, c))
      : [],
    type: types[floor][column],
  })));

  return [assignBackgrounds({floors}, startSeed), seed];
}

/**
 * Gives every fight on the map a background. Each kind of node deals from its
 * own shuffled pool and reshuffles when it runs out, so a run sees them all
 * before any repeats. Nodes that already have one keep it.
 *
 * It uses its own seed made from the map's seed, so adding backgrounds didn't
 * change the maps, fights or rewards that a seed gives.
 */
export function assignBackgrounds(map: IRunMap, mapSeed: number): IRunMap {
  let seed = (mapSeed ^ 0x5bd1e995) | 0;
  const decks = new Map<string, string[]>();
  const deal = (pool: string[], key: string): string => {
    let deck = decks.get(key) ?? [];
    if (deck.length === 0) {
      [deck, seed] = shuffled(pool, seed);
    }
    decks.set(key, deck.slice(1));
    return deck[0];
  };
  return {
    floors: map.floors.map((floor) => floor.map((node) => {
      const pool = backgroundPool(node.type);
      if (node.background || pool.length === 0) { return node; }
      // battles and elites deal from one deck, so a run spreads them over every place
      return {...node, background: deal(pool, node.type === NodeType.BOSS ? 'boss' : 'fight')};
    })),
  };
}

export function findNode(map: IRunMap, id?: string): IMapNode | undefined {
  if (id === undefined) { return undefined; }
  for (const floor of map.floors) {
    const node = floor.find((n) => n.id === id);
    if (node) { return node; }
  }
  return undefined;
}
