// @vitest-environment jsdom
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import {placeTip, tip} from './tooltip';
import TooltipLayer from './tooltip.component';

afterEach(cleanup);

describe('placeTip', () => {
  const target = {left: 100, top: 200, width: 40, height: 20};

  it('centers the tooltip above the target', () => {
    expect(placeTip(target, 60, 30, 800, 600)).toEqual({left: 90, top: 162, below: false});
  });

  it('flips below when there is no room above', () => {
    expect(placeTip({...target, top: 10}, 60, 30, 800, 600)).toEqual({left: 90, top: 38, below: true});
  });

  it('stays inside the viewport', () => {
    expect(placeTip({...target, left: 780}, 60, 30, 800, 600).left).toBe(734);
    expect(placeTip({...target, left: 0}, 60, 30, 800, 600).left).toBe(6);
  });
});

describe('TooltipLayer', () => {
  const hover = (element: Element) => fireEvent.pointerOver(element, {pointerType: 'mouse', buttons: 0});

  it('shows the tip with its title right away on hover, and hides it on leave', () => {
    render(<><span {...tip('Takes 50% more damage.', 'Vulnerable 2')}>💔 2</span><TooltipLayer/></>);
    const chip = screen.getByText('💔 2');
    hover(chip);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.textContent).toBe('Vulnerable 2Takes 50% more damage.');
    expect(chip.getAttribute('aria-describedby')).toBe(tooltip.id);
    fireEvent.pointerOut(chip, {pointerType: 'mouse', relatedTarget: document.body});
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(chip.getAttribute('aria-describedby')).toBeNull();
  });

  it('hides on press, so dragging a card does not leave a tip behind', () => {
    render(<><div {...tip('Deal 6 damage.')}>⚔ 6</div><TooltipLayer/></>);
    hover(screen.getByText('⚔ 6'));
    expect(screen.getByRole('tooltip')).toBeTruthy();
    fireEvent.pointerDown(screen.getByText('⚔ 6'), {pointerType: 'mouse'});
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('shows on a long press with touch', () => {
    vi.useFakeTimers();
    render(<><div {...tip('Cards left to draw.', 'Draw pile')}>🂠 5</div><TooltipLayer/></>);
    fireEvent.pointerDown(screen.getByText('🂠 5'), {pointerType: 'touch', clientX: 5, clientY: 5});
    expect(screen.queryByRole('tooltip')).toBeNull();
    act(() => { vi.advanceTimersByTime(450); });
    expect(screen.getByRole('tooltip').textContent).toBe('Draw pileCards left to draw.');
    vi.useRealTimers();
  });
});
