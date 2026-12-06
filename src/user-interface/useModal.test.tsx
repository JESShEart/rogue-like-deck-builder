// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {useRef, useState} from 'react';
import {ABOVE_OVERLAY_ATTRIBUTE, focusQuietly, useModal} from './useModal';

afterEach(cleanup);

function Dialog({onClose, quiet}: {onClose?: () => void, quiet?: boolean}) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, {onClose, quiet});
  return (
    <div ref={ref} role='dialog'>
      <button>Inside</button>
    </div>
  );
}

function Screen({closable = true, quiet = false}: {closable?: boolean, quiet?: boolean}) {
  const [open, setOpen] = useState(false);
  return (
    <div className='stage'>
      <main>
        <button onClick={() => setOpen(true)}>Open</button>
        <div>
          <button>Behind</button>
          <div {...{[ABOVE_OVERLAY_ATTRIBUTE]: ''}}><button>Kept</button></div>
        </div>
      </main>
      {open && <Dialog onClose={closable ? () => setOpen(false) : undefined} quiet={quiet}/>}
    </div>
  );
}

const button = (name: string) => screen.getByRole('button', {name});
/** Whether the element or anything around it is inert. */
function isInert(element: HTMLElement) {
  for (let e: HTMLElement | null = element; e; e = e.parentElement) { if (e.inert) { return true; } }
  return false;
}

it('moves focus in, makes everything behind inert except kept elements, and undoes it on close', () => {
  render(<Screen/>);
  button('Open').focus();
  fireEvent.click(button('Open'));
  expect(document.activeElement).toBe(button('Inside'));
  expect(isInert(screen.getByText('Behind'))).toBe(true);
  expect(isInert(screen.getByText('Open'))).toBe(true);
  expect(isInert(screen.getByText('Kept'))).toBe(false);
  fireEvent.keyDown(window, {key: 'Escape'});
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(isInert(screen.getByText('Behind'))).toBe(false);
  expect(document.activeElement).toBe(button('Open'));
});

it('closes when keyboard focus leaves it, but not after a click', () => {
  render(<Screen/>);
  fireEvent.click(button('Open'));
  fireEvent.pointerDown(button('Kept'));
  fireEvent.focusOut(button('Inside'), {relatedTarget: button('Kept')});
  expect(screen.queryByRole('dialog')).not.toBeNull();
});

it('closes when Tab moves focus out of it', () => {
  render(<Screen/>);
  fireEvent.click(button('Open'));
  fireEvent.focusOut(button('Inside'), {relatedTarget: button('Kept')});
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('stays open on Escape when it has no way to close', () => {
  render(<Screen closable={false}/>);
  fireEvent.click(button('Open'));
  fireEvent.keyDown(window, {key: 'Escape'});
  expect(screen.queryByRole('dialog')).not.toBeNull();
});

it('can move focus in quietly, without the ring, until a key is pressed', () => {
  render(<Screen quiet/>);
  fireEvent.click(button('Open'));
  expect(document.activeElement).toBe(button('Inside'));
  expect(button('Inside').hasAttribute('data-quiet-focus')).toBe(true);
  fireEvent.keyDown(document, {key: 'ArrowDown'});
  expect(button('Inside').hasAttribute('data-quiet-focus')).toBe(false);
});

it('focusQuietly ignores a missing element', () => {
  expect(() => focusQuietly(null)).not.toThrow();
});

it('keeps Tab inside a dialog that has no way to close, cycling through what is kept above it', () => {
  render(<Screen closable={false}/>);
  fireEvent.click(button('Open'));
  // the live stops, in page order: Kept, then Inside
  button('Inside').focus();
  fireEvent.keyDown(window, {key: 'Tab'});
  expect(document.activeElement).toBe(button('Kept'));
  fireEvent.keyDown(window, {key: 'Tab', shiftKey: true});
  expect(document.activeElement).toBe(button('Inside'));
});
