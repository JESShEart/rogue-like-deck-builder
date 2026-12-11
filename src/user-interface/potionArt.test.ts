import {describe, expect, it} from 'vitest';
import {PotionKind} from '../engine/battle/Potion';
import {potionHelp} from './potionArt';

describe('potionHelp', () => {
  it('says what the regeneration potion heals, when, and what stops it', () => {
    expect(potionHelp(PotionKind.REGENERATE)).toBe(
      'Heal 3 at the start of each turn this fight. '
      + 'A heal is skipped if you lost 6 or more health since your last turn. '
      + 'Drink it on your turn for 1 energy.',
    );
  });

  it('leaves a potion with no catch as its effect and cost', () => {
    expect(potionHelp(PotionKind.BLOCK)).toBe('Gain 15 block. Drink it on your turn for 1 energy.');
  });
});
