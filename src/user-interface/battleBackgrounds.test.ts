import {BATTLE_BACKGROUNDS} from '../engine/data/Backgrounds';
import {BACKGROUND_ART, backdropStyle, backgroundStyle} from './battleBackgrounds';

describe('battle backgrounds', () => {
  it('has a picture for every background id', () => {
    BATTLE_BACKGROUNDS.forEach((id) => expect(BACKGROUND_ART[id]).toEqual(expect.any(String)));
  });

  it('falls back to the default background for a missing or unknown id', () => {
    expect(backgroundStyle(undefined)).toBeUndefined();
    expect(backgroundStyle('nowhere')).toBeUndefined();
    expect(backgroundStyle('field')!.backgroundImage).toContain('field');
  });

  it('gives a backdrop for a known background, and leaves the tavern default otherwise', () => {
    expect((backdropStyle('swamp') as Record<string, string>)['--backdrop']).toContain('swamp');
    expect(backdropStyle(undefined)).toBeUndefined();
    expect(backdropStyle('nowhere')).toBeUndefined();
  });
});
