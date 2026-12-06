import {BATTLE_BACKGROUNDS} from '../engine/data/Backgrounds';

const files = import.meta.glob<string>('./backgrounds/*.webp', {eager: true, import: 'default', query: '?url'});

/** Picture URL for each battle background id. */
export const BACKGROUND_ART: {[id: string]: string} = Object.fromEntries(
  BATTLE_BACKGROUNDS.map((id) => [id, files[`./backgrounds/${id}.webp`]]),
);

/** Inline style that shows a background, or nothing (the default field) for an unknown id. */
export function backgroundStyle(id?: string): React.CSSProperties | undefined {
  const url = id ? BACKGROUND_ART[id] : undefined;
  return url ? {backgroundImage: `url('${url}')`} : undefined;
}

/**
 * Inline style for a screen's blurred, dimmed backdrop (see .run-backdrop): the
 * given battle background, or the tavern when there is none.
 */
export function backdropStyle(id?: string): React.CSSProperties | undefined {
  const url = id ? BACKGROUND_ART[id] : undefined;
  return url ? {'--backdrop': `url('${url}')`} as React.CSSProperties : undefined;
}
