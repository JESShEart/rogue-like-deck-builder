// @vitest-environment jsdom
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';

// stands in for the service worker registration vite-plugin-pwa provides
const pwaRegister = vi.hoisted(() => ({
  needRefresh: undefined as (() => void) | undefined,
  updateSW: vi.fn(() => Promise.resolve()),
}));
vi.mock('virtual:pwa-register', () => ({
  registerSW: (options: {onNeedRefresh: () => void}) => {
    pwaRegister.needRefresh = options.onNeedRefresh;
    return pwaRegister.updateSW;
  },
}));

afterEach(cleanup);

/** A fresh pwa module and title screen per test, as the install offer is kept for the whole page. */
async function renderTitle() {
  vi.resetModules();
  const {startPwa} = await import('./pwa');
  const {default: TitleScreen} = await import('./title-screen.component');
  startPwa();
  render(<TitleScreen onStart={() => undefined}/>);
}

function offerInstall() {
  const offer = Object.assign(new Event('beforeinstallprompt', {cancelable: true}), {
    prompt: vi.fn(() => Promise.resolve()),
    userChoice: Promise.resolve({outcome: 'accepted'}),
  });
  act(() => { window.dispatchEvent(offer); });
  return offer;
}

it('offers Install only once the browser does, and shows the browser\'s dialog', async () => {
  await renderTitle();
  expect(screen.queryByRole('button', {name: /Install/})).toBeNull();

  const offer = offerInstall();
  expect(offer.defaultPrevented).toBe(true);

  await act(async () => { fireEvent.click(screen.getByRole('button', {name: /Install/})); });
  expect(offer.prompt).toHaveBeenCalledTimes(1);
  // an offer can only be used once
  expect(screen.queryByRole('button', {name: /Install/})).toBeNull();
});

it('hides Install once the game is installed', async () => {
  await renderTitle();
  offerInstall();
  act(() => { window.dispatchEvent(new Event('appinstalled')); });
  expect(screen.queryByRole('button', {name: /Install/})).toBeNull();
});

it('offers Update when a new version is waiting, and switches to it', async () => {
  await renderTitle();
  expect(screen.queryByRole('button', {name: /Update/})).toBeNull();

  act(() => { pwaRegister.needRefresh?.(); });
  fireEvent.click(screen.getByRole('button', {name: /Update/}));
  expect(pwaRegister.updateSW).toHaveBeenCalledTimes(1);
});
