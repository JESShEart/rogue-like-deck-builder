// @vitest-environment jsdom
import {cleanup, render, screen} from '@testing-library/react';
import App from './App';

afterEach(cleanup);

it('renders the battle without crashing', () => {
  render(<App />);
  expect(screen.getByText('End Turn')).toBeTruthy();
  expect(screen.getByText('Hero')).toBeTruthy();
});
