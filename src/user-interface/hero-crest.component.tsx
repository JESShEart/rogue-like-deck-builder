import {classAccent, heroArt, heroLook} from './heroArt';
import './hero-crest.component.css';

/** A round crest of a hero's face, ringed in their class color. */
export default function HeroCrest({heroId}: {heroId: string}) {
  return (
    <span
      className='hero-crest'
      aria-hidden='true'
      style={{
        ...classAccent(heroId),
        backgroundImage: `url(${heroArt(heroId)})`,
        backgroundPosition: heroLook(heroId).crest.map((v) => `${v}px`).join(' '),
      }}
    />
  );
}
