import {HERO_ART, heroFit} from './heroArt';

describe('hero art', () => {
  it('moves the rogue\'s shadow under her feet and leaves the others alone', () => {
    expect(heroFit(HERO_ART.rogue).shadowX).toBeLessThan(0);
    expect(heroFit(HERO_ART.fighter)).toEqual({scale: 1, shadowX: 0, shadowY: 0, shadowWidth: 1, lift: 0});
    expect(heroFit('unknown.webp')).toEqual({scale: 1, shadowX: 0, shadowY: 0, shadowWidth: 1, lift: 0});
  });
});
