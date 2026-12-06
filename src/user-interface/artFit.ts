import {CSSProperties} from 'react';

/**
 * Fine tuning for one character's art, since every picture is drawn a little differently.
 * scale: size against everyone else; a hunched or bulky figure looks bigger than its height says.
 * shadowX: where the feet meet the ground, in pixels of the 880-tall art from its middle (right is positive).
 * shadowY: how far to raise the shadow, in the same pixels, for feet planted above the art's bottom edge.
 * shadowWidth: the shadow's width against the usual one.
 */
export interface IArtFit {
  scale: number;
  shadowX: number;
  shadowY: number;
  shadowWidth: number;
}

export const NO_FIT: IArtFit = {scale: 1, shadowX: 0, shadowY: 0, shadowWidth: 1};

/** The CSS variables character.component.css reads to size the art and place its shadow. */
export const fitStyle = ({scale, shadowX, shadowY, shadowWidth}: IArtFit): CSSProperties => (
  {'--art-scale': scale, '--shadow-x': shadowX, '--shadow-y': shadowY, '--shadow-width': shadowWidth} as CSSProperties
);
