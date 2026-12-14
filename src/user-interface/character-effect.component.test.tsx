// @vitest-environment jsdom
import {cleanup, render} from '@testing-library/react';
import {EffectType} from '../engine/battle/IEffect';
import CharacterEffectComponent from './character-effect.component';

afterEach(cleanup);

const popUp = (container: HTMLElement) => container.querySelector('.effect-amount')!;

it('pops up a killing blow at its full damage past block, overkill included', () => {
  const {container} = render(<CharacterEffectComponent effect={{
    amount: 30, effectType: EffectType.DAMAGE_TARGET, targetId: 1, blocked: 5, dealt: 10, uncapped: 25,
  }}/>);
  expect(popUp(container).textContent).toMatch(/^25/);
  expect(popUp(container).textContent).toContain('5 blocked');
});

it('pops up a heal at its full amount, overheal included', () => {
  const {container} = render(<CharacterEffectComponent effect={{
    amount: 12, effectType: EffectType.HEAL_TARGET, targetId: 0, dealt: 5, uncapped: 12,
  }}/>);
  expect(popUp(container).textContent).toBe('12');
});
