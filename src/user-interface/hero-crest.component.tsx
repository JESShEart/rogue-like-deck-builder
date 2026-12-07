import {CSSProperties} from 'react';
import {classAccent, crestArt, DUO_ART} from './heroArt';
import './hero-crest.component.css';

interface IProps {
  readonly heroId: string;
  /** A duo hero: whose face to show. Left out, both partners show, split by a slanted line. */
  readonly partner?: string;
}

/** The crest's size in px, and the height of the art in it, which a crest's face offset is measured for. */
const CREST = 72;
const ART_HEIGHT = 720;

/** A split crest draws each face this much smaller, so a whole face fits in half the crest. */
const SPLIT_SCALE = 0.7;

/** Where each face of a split crest centers: the middle of its side of the slanted line (see the CSS). */
const SPLIT_CENTERS: readonly (readonly [number, number])[] = [[CREST / 4 + 3, CREST / 2], [CREST * 3 / 4 + 1, CREST / 2]];

/**
 * A face as a crest's background, centered on a point in the crest (its middle by default),
 * at a scale of the usual art size.
 */
const face = (
  art: string, crest: readonly [number, number], scale = 1, center: readonly [number, number] = [CREST / 2, CREST / 2],
): CSSProperties => ({
  backgroundImage: `url(${art})`,
  backgroundSize: `auto ${ART_HEIGHT * scale}px`,
  backgroundPosition: crest.map((v, i) => `${center[i] - scale * (CREST / 2 - v)}px`).join(' '),
});

/** A round crest of a hero's face, ringed in their class color. */
export default function HeroCrest({heroId, partner}: IProps) {
  const partners = DUO_ART[heroId];
  if (partners && !partner) {
    const [lead, other] = partners;
    return (
      <span className='hero-crest hero-crest-split' aria-hidden='true' style={classAccent(heroId)}>
        <span className='hero-crest-half hero-crest-half-first' style={face(lead.art, lead.crest, SPLIT_SCALE, SPLIT_CENTERS[0])}/>
        <span className='hero-crest-half hero-crest-half-second' style={face(other.art, other.crest, SPLIT_SCALE, SPLIT_CENTERS[1])}/>
      </span>
    );
  }
  const {art, crest} = crestArt(heroId, partner);
  return <span className='hero-crest' aria-hidden='true' style={{...classAccent(heroId), ...face(art, crest)}}/>;
}
