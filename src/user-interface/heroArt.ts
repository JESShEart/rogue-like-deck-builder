import fighter from './hero-fighter.webp';
import rogue from './hero-rogue.webp';
import sorceress from './hero-sorceress.webp';

/** Full-body art for each hero id, used on hero select, the map and in battle. */
export const HERO_ART: {[heroId: string]: string} = {
  fighter,
  rogue,
  sorceress,
};

/** Art for a hero id, falling back to the fighter for an id with no art. */
export const heroArt = (heroId: string | undefined): string => (heroId && HERO_ART[heroId]) || fighter;
