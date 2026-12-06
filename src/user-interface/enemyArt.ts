import placeholder from './Nightmare.png';

const files = import.meta.glob<string>('./enemies/*.webp', {eager: true, import: 'default', query: '?url'});

/**
 * Full-body art for each enemy, by id: enemies/<id>.webp, where the id is the
 * enemy's name in lower case (raider.webp for the Raider). Drop a file in and
 * it is used; an enemy without one shows the placeholder.
 */
export const ENEMY_ART: {[id: string]: string} = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.replace(/^.*\/(.+)\.webp$/, '$1'), url]),
);

/** The art id for an enemy name, ignoring the number a repeated enemy gets ("Cogwisp 2" → "cogwisp"). */
export const enemyArtId = (name: string): string => name.replace(/\s+\d+$/, '').trim().toLowerCase().replace(/\s+/g, '-');

/** Art for an enemy, by its name, or the placeholder. */
export const enemyArt = (name: string): string => ENEMY_ART[enemyArtId(name)] ?? placeholder;

/** Elites and bosses, who fight alone: drawn larger than everyone else, rising into the space above them. */
const LARGE = new Set(['warlord', 'overlord']);

export const enemyIsLarge = (name: string): boolean => LARGE.has(enemyArtId(name));

/** Enemies drawn in the air: they hover above the ground, over a smaller, fainter shadow. */
const FLYING = new Set(['stinger', 'cogwisp']);

export const enemyFlies = (name: string): boolean => FLYING.has(enemyArtId(name));
