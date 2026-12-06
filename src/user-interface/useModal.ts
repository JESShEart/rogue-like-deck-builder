import {RefObject, useEffect, useRef} from 'react';

/** Marks an element that stays usable above every overlay, like the music button and the time travel panel. */
export const ABOVE_OVERLAY_ATTRIBUTE = 'data-above-overlay';
/** While set on the focused element, focus-ring.css leaves the ring off. */
const QUIET_FOCUS_ATTRIBUTE = 'data-quiet-focus';

/**
 * Moves focus to an element without showing the focus ring, for focus the
 * game moves on its own, such as onto the Victory button or the first map
 * node. Without it, the browser shows the ring whenever the last input was a
 * key press. The ring comes back as soon as the player uses the keyboard.
 */
export function focusQuietly(element: HTMLElement | null | undefined) {
  if (!element) { return; }
  element.setAttribute(QUIET_FOCUS_ATTRIBUTE, '');
  const speak = () => {
    element.removeAttribute(QUIET_FOCUS_ATTRIBUTE);
    document.removeEventListener('keydown', speak, true);
    element.removeEventListener('blur', speak);
  };
  document.addEventListener('keydown', speak, true);
  element.addEventListener('blur', speak);
  element.focus({preventScroll: true});
}

const FOCUSABLE = 'button:not(:disabled), a[href], input:not(:disabled), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Makes everything on the stage inert except the dialog, and anything marked
 * with ABOVE_OVERLAY_ATTRIBUTE. A kept element's container stays live, but
 * everything else in it is made inert, so a kept element can sit anywhere.
 * Returns a function that undoes it.
 */
function inertAllBut(root: Element, keep: Element[]): () => void {
  const changed: HTMLElement[] = [];
  const visit = (parent: Element) => {
    for (const child of Array.from(parent.children)) {
      if (!(child instanceof HTMLElement) || keep.includes(child)) { continue; }
      if (keep.some((k) => child.contains(k))) {
        visit(child);
      } else if (!child.inert) {
        child.inert = true;
        changed.push(child);
      }
    }
  };
  visit(root);
  return () => changed.forEach((element) => { element.inert = false; });
}

/**
 * Keeps Tab cycling through what's still live, the dialog and the elements
 * kept above it, for a dialog that can't be closed. Without it, Tab from the
 * last of them leaves the page (the browser's address bar, or an invisible stop
 * when the game is embedded) before coming back round.
 */
function keepTabInside(e: KeyboardEvent, stage: Element) {
  const live = Array.from(stage.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => !isInert(el));
  if (live.length === 0) { return; }
  const first = live[0];
  const last = live[live.length - 1];
  const active = document.activeElement;
  const target = e.shiftKey
    ? (active === first || !live.includes(active as HTMLElement) ? last : null)
    : (active === last || !live.includes(active as HTMLElement) ? first : null);
  if (target) {
    e.preventDefault();
    target.focus();
  }
}

/** Whether an element or anything around it is inert. */
function isInert(element: HTMLElement) {
  for (let e: HTMLElement | null = element; e; e = e.parentElement) { if (e.inert) { return true; } }
  return false;
}

interface IModalOptions {
  /** Closes it on Escape, or when keyboard focus leaves it. Leave out for a dialog that can't be closed. */
  onClose?: () => void;
  /** Where focus goes when it opens. Defaults to the first thing in it that takes focus. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** Moves focus in without showing the ring, for a dialog the game opens on its own. */
  quiet?: boolean;
  /**
   * Where focus goes when it closes, such as the button that opened it. Defaults to
   * whatever had focus before, but Safari doesn't focus a button you click, so pass it.
   */
  returnFocus?: RefObject<HTMLElement | null>;
}

/**
 * The behaviour every overlay shares, so it acts like a modal dialog:
 * - everything behind it is inert, so Tab can't reach it, except the music
 *   button and anything else marked to stay above overlays;
 * - focus moves into it when it opens, and back where it was when it closes;
 * - if it can't be closed, Tab cycles through it and what's kept above it,
 *   instead of leaving the page;
 * - if it can be closed, Escape closes it, and so does Tab moving keyboard
 *   focus out of it (a click elsewhere, such as on the music button, doesn't).
 */
export function useModal(ref: RefObject<HTMLElement | null>, {onClose, initialFocus, quiet = false, returnFocus}: IModalOptions = {}) {
  // read the latest without reopening the dialog when the parent passes a new function
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });
  const closable = !!onClose;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) { return undefined; }
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const back = returnFocus?.current ?? before;
    const stage = dialog.closest('.stage') ?? document.body;
    const restoreInert = inertAllBut(stage, [dialog, ...Array.from(stage.querySelectorAll(`[${ABOVE_OVERLAY_ATTRIBUTE}]`))]);

    const target = initialFocus?.current ?? dialog.querySelector<HTMLElement>(FOCUSABLE);
    if (quiet) { focusQuietly(target); } else { target?.focus({preventScroll: true}); }

    let pointerAt = -Infinity;
    const onPointer = () => { pointerAt = performance.now(); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closable) { closeRef.current?.(); }
      if (e.key === 'Tab' && !closable) { keepTabInside(e, stage); }
    };
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget;
      // only keyboard focus moving on to something outside closes it; a click on the music button doesn't
      if (!closable || !(next instanceof Node) || dialog.contains(next) || performance.now() - pointerAt < 500) { return; }
      closeRef.current?.();
    };
    document.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('keydown', onKey);
    dialog.addEventListener('focusout', onFocusOut);

    return () => {
      document.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('keydown', onKey);
      dialog.removeEventListener('focusout', onFocusOut);
      restoreInert();
      // focus goes back where it was, unless the player already moved it somewhere else
      const active = document.activeElement;
      if (back?.isConnected && (!active || active === document.body || dialog.contains(active))) {
        back.focus({preventScroll: true});
      }
    };
    // opening and closing are the dialog mounting and unmounting
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
