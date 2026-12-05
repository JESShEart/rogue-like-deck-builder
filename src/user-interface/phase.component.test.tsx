// @vitest-environment jsdom
import {cleanup, render, screen} from '@testing-library/react';
import {Phase} from '../engine/battle/IBattle';
import PhaseComponent from './phase.component';

afterEach(cleanup);

it('checks off past phases, marks the current one and leaves later ones open', () => {
  render(<PhaseComponent phase={Phase.DRAW}/>);
  const items = screen.getAllByRole('listitem');
  expect(items.map((li) => li.textContent)).toEqual(['✓Upkeep', '✓Enemies plan', '●Draw', '○Your turn', '○Enemies act']);
  expect(items[2].getAttribute('aria-current')).toBe('step');
  expect(items[0].className).toContain('done');
  expect(items[4].className).toContain('upcoming');
});
