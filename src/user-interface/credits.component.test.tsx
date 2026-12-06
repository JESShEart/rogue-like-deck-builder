// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import CreditsControl from './credits.component';

afterEach(cleanup);

const open = () => fireEvent.click(screen.getByRole('button', {name: 'Credits'}));

it('opens the credits from the info button', () => {
  render(<CreditsControl/>);
  expect(screen.queryByRole('dialog')).toBeNull();
  open();
  const dialog = screen.getByRole('dialog', {name: 'Dawnward'});
  expect(dialog.textContent).toContain('Jesse Hart');
  expect(dialog.textContent).not.toContain('foundation');
  expect(screen.getByRole('link', {name: /@JESShEart/}).getAttribute('href')).toBe('https://github.com/JESShEart');
  expect(dialog.textContent).toContain('Flux 3 Klein 5.6B');
  expect(screen.getByRole('link', {name: /Source code/}).getAttribute('href'))
    .toBe('https://github.com/JESShEart/rogue-like-deck-builder');
  expect(document.activeElement).toBe(screen.getByRole('button', {name: 'Close credits'}));
});

it('closes with the close button and gives focus back to the info button', () => {
  render(<CreditsControl/>);
  open();
  fireEvent.click(screen.getByRole('button', {name: 'Close credits'}));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole('button', {name: 'Credits'}));
});

it('closes with Escape', () => {
  render(<CreditsControl/>);
  open();
  fireEvent.keyDown(window, {key: 'Escape'});
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('closes on a click outside the panel, but not inside it', () => {
  render(<CreditsControl/>);
  open();
  fireEvent.click(screen.getByRole('heading', {name: 'Dawnward'}));
  expect(screen.queryByRole('dialog')).not.toBeNull();
  fireEvent.click(screen.getByRole('dialog'));
  expect(screen.queryByRole('dialog')).toBeNull();
});
