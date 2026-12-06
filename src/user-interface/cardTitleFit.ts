/** A card title's largest font size, in px. */
export const TITLE_MAX_SIZE = 17;
/** The smallest a title shrinks to before it wraps onto a second line instead. */
export const TITLE_MIN_SIZE = 15;
const STEP = 0.5;

export interface ITitleFit {
  readonly size: number;
  /** True only when even the smallest size doesn't fit on one line. */
  readonly wrap: boolean;
}

/**
 * The size a card title needs to fit on one line between the cost and the class
 * gem: the largest size from TITLE_MAX_SIZE down to TITLE_MIN_SIZE whose width
 * fits. When none fits, it wraps onto two lines at the largest size whose
 * longest word still fits on a line.
 *
 * @param widthAt the title's one-line width at a font size
 * @param longestWordAt the width of its longest word at a font size
 */
export function fitTitle(widthAt: (size: number) => number, longestWordAt: (size: number) => number, available: number): ITitleFit {
  for (let size = TITLE_MAX_SIZE; size >= TITLE_MIN_SIZE; size -= STEP) {
    if (widthAt(size) <= available) { return {size, wrap: false}; }
  }
  for (let size = TITLE_MAX_SIZE; size > TITLE_MIN_SIZE; size -= STEP) {
    if (longestWordAt(size) <= available) { return {size, wrap: true}; }
  }
  return {size: TITLE_MIN_SIZE, wrap: true};
}
