/**
 * Game-styled tooltips. Put data-tip on any element (and data-tip-title for a
 * bold heading); the single TooltipLayer shows it right away on hover, focus,
 * or a long press on touch screens.
 */
export const TIP_ATTRIBUTE = 'data-tip';
export const TIP_TITLE_ATTRIBUTE = 'data-tip-title';

/** Spread onto an element to give it a tooltip. */
export function tip(text: string, title?: string): {[attribute: string]: string} {
  return title ? {[TIP_ATTRIBUTE]: text, [TIP_TITLE_ATTRIBUTE]: title} : {[TIP_ATTRIBUTE]: text};
}

export interface IRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export const TIP_GAP = 8;
export const TIP_MARGIN = 6;

/**
 * Where to put a tooltip of the given size: centered above the target, or
 * below it when there is no room above, and kept inside the viewport.
 */
export function placeTip(
  target: IRect, tipWidth: number, tipHeight: number, viewportWidth: number, viewportHeight: number,
): {left: number; top: number; below: boolean} {
  const centered = target.left + target.width / 2 - tipWidth / 2;
  const left = Math.min(Math.max(centered, TIP_MARGIN), Math.max(TIP_MARGIN, viewportWidth - tipWidth - TIP_MARGIN));
  const above = target.top - TIP_GAP - tipHeight;
  if (above >= TIP_MARGIN) {
    return {left, top: above, below: false};
  }
  const below = target.top + target.height + TIP_GAP;
  return {left, top: Math.min(below, Math.max(TIP_MARGIN, viewportHeight - tipHeight - TIP_MARGIN)), below: true};
}
