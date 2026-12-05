import {nextInt} from '../battle/Random';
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

/** Builds a map of floors with two to four choices each, ending in one boss. Returns the next seed too. */
export function generateMap(seed: number): [IRunMap, number] {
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
    column,
    floor,
    id: nodeId(floor, column),
    next: floor + 1 < sizes.length
      ? connections(column, size, sizes[floor + 1]).map((c) => nodeId(floor + 1, c))
      : [],
    type: types[floor][column],
  })));

  return [{floors}, seed];
}

export function findNode(map: IRunMap, id?: string): IMapNode | undefined {
  if (id === undefined) { return undefined; }
  for (const floor of map.floors) {
    const node = floor.find((n) => n.id === id);
    if (node) { return node; }
  }
  return undefined;
}
