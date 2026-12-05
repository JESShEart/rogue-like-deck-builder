// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import App from './App';

afterEach(cleanup);

it('opens on the run map and starts a battle from the first floor', () => {
  render(<App />);
  expect(screen.getByText('Choose your path')).toBeTruthy();
  const firstFloor = screen.getAllByRole('button', {name: /Battle, floor 1/});
  expect(firstFloor.length).toBeGreaterThanOrEqual(2);
  fireEvent.click(firstFloor[0]);
  expect(screen.getByText('End Turn')).toBeTruthy();
  expect(screen.getByText('Hero')).toBeTruthy();
});
