import {BATTLE_BACKGROUNDS, BattleBackground, CAMP_BACKGROUNDS, SHOP_BACKGROUNDS} from '../engine/data/Backgrounds';
import {IMapNode, NodeType} from '../engine/run/IRun';

const files = import.meta.glob<string>('./backgrounds/*.webp', {eager: true, import: 'default', query: '?url'});

/** Picture URL for each background id, battles', shops' and camps'. */
export const BACKGROUND_ART: {[id: string]: string} = Object.fromEntries(
  [...BATTLE_BACKGROUNDS, ...SHOP_BACKGROUNDS, ...CAMP_BACKGROUNDS].map((id) => [id, files[`./backgrounds/${id}.webp`]]),
);

/** Inline style that shows a background, or nothing (the default field) for an unknown id. */
export function backgroundStyle(id?: string): React.CSSProperties | undefined {
  const url = id ? BACKGROUND_ART[id] : undefined;
  return url ? {backgroundImage: `url('${url}')`} : undefined;
}

/**
 * How far some battle pictures are raised, in stage pixels, so the fighters' feet land on open floor.
 * Everyone stands on one ground line (see .portrait); a picture whose floor sits low, under steps
 * or a back wall, slides up to meet it instead. The battle's backdrop reaches 40px past the
 * battlefield's edges (see drunk-haze.css), so a lift up to about 30px never shows an edge.
 */
const BATTLE_LIFT: Partial<Record<BattleBackground, number>> = {
  // the steps up to the throne come down to the ground line: the fighters' back feet stood on them
  'dark-throne': 30,
};

/** Inline style for a battle's backdrop: its picture, raised where its floor sits low. */
export function battleBackdropStyle(id?: string): React.CSSProperties | undefined {
  const style = backgroundStyle(id);
  const lift = BATTLE_LIFT[id as BattleBackground];
  return style && lift ? {...style, '--backdrop-lift': `${lift}px`} as React.CSSProperties : style;
}

/**
 * Inline style for a screen's blurred, dimmed backdrop (see .run-backdrop): the
 * given battle background, or the tavern when there is none.
 */
export function backdropStyle(id?: string): React.CSSProperties | undefined {
  const url = id ? BACKGROUND_ART[id] : undefined;
  return url ? {'--backdrop': `url('${url}')`} as React.CSSProperties : undefined;
}

/** Stands in for a rest stop or shop without a picture of its own, such as on a map saved before them. */
const REST_ART = files['./backgrounds/tavern.webp'];

/**
 * The picture a map node previews: its place, a fight's background, a shop or a camp, or the
 * tavern for a rest stop or shop without a picture of its own.
 */
export function nodeArt(node: IMapNode): string | undefined {
  if (node.background) { return BACKGROUND_ART[node.background]; }
  return node.type === NodeType.REST || node.type === NodeType.SHOP ? REST_ART : undefined;
}
