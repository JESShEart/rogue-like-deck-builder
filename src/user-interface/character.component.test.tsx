// @vitest-environment jsdom
import {cleanup, render, screen} from '@testing-library/react';
import {CharacterType, IdentifiedHero} from '../engine/battle/ICharacter';
import CharacterComponent from './character.component';
import {HERO_ART, HERO_DAMAGED_ART} from './heroArt';

const hero = (health: number): IdentifiedHero =>
  ({id: 1, characterType: CharacterType.HERO, name: 'Rowan', health, maxHealth: 50});

const artSrc = () => (screen.getByAltText('Rowan') as HTMLImageElement).getAttribute('src');
const fadingSrc = () => document.querySelector('.art-fade-out img')?.getAttribute('src');

afterEach(cleanup);

describe('hero art at low health', () => {
  it('shows the usual art with no fade at first', () => {
    render(<CharacterComponent character={hero(50)} art={HERO_ART.rogue}/>);
    expect(artSrc()).toBe(HERO_ART.rogue);
    expect(fadingSrc()).toBeUndefined();
  });

  it('starts on the damaged art, with no fade, when the hero is already low', () => {
    render(<CharacterComponent character={hero(10)} art={HERO_ART.rogue}/>);
    expect(artSrc()).toBe(HERO_DAMAGED_ART.rogue);
    expect(fadingSrc()).toBeUndefined();
  });

  it('crossfades to the damaged art at 30% health and back when healed above it', () => {
    const {rerender} = render(<CharacterComponent character={hero(16)} art={HERO_ART.rogue}/>);
    rerender(<CharacterComponent character={hero(15)} art={HERO_ART.rogue}/>);
    expect(artSrc()).toBe(HERO_DAMAGED_ART.rogue);
    expect(fadingSrc()).toBe(HERO_ART.rogue);

    rerender(<CharacterComponent character={hero(20)} art={HERO_ART.rogue}/>);
    expect(artSrc()).toBe(HERO_ART.rogue);
    expect(fadingSrc()).toBe(HERO_DAMAGED_ART.rogue);
  });
});
