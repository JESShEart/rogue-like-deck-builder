import {CSSProperties} from 'react';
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

/** How a hero's class is branded: an accent color and where their face sits for a round crest. */
export interface IHeroLook {
  readonly accent: string;
  /** Background offset, in px, that centers the face in a 72px crest when the art is 720px tall. */
  readonly crest: readonly [number, number];
}

export const HERO_LOOK: {[heroId: string]: IHeroLook} = {
  fighter: {accent: '#d9534f', crest: [-160, -46]},
  rogue: {accent: '#5cb85c', crest: [-111, -16]},
  sorceress: {accent: '#a77bd6', crest: [-82, -43]},
};

export const heroLook = (heroId: string | undefined): IHeroLook => (heroId && HERO_LOOK[heroId]) || HERO_LOOK.fighter;

/** The CSS variable that carries a hero's class color, for a panel that shows their crest or class tag. */
export const classAccent = (heroId: string): CSSProperties => ({'--class-accent': heroLook(heroId).accent} as CSSProperties);
