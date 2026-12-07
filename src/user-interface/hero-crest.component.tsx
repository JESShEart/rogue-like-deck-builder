import {classAccent, crestArt} from './heroArt';
import './hero-crest.component.css';

interface IProps {
  readonly heroId: string;
  /** A duo hero: whose face to show. Left out, the partner who leads first. */
  readonly partner?: string;
}

/** A round crest of a hero's face, ringed in their class color. */
export default function HeroCrest({heroId, partner}: IProps) {
  const {art, crest} = crestArt(heroId, partner);
  return (
    <span
      className='hero-crest'
      aria-hidden='true'
      style={{
        ...classAccent(heroId),
        backgroundImage: `url(${art})`,
        backgroundPosition: crest.map((v) => `${v}px`).join(' '),
      }}
    />
  );
}
