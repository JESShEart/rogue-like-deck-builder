import {CSSProperties} from 'react';
import {duoArt} from './heroArt';
import './hero-image.component.css';

interface IProps {
  /** The hero's art, as their health stands (see artAtHealth). */
  readonly art: string;
  readonly alt: string;
  /** A duo hero in a fight: the partner in front. Left out, both stand side by side in full view. */
  readonly lead?: string;
  /** Classes for each picture, such as a battle motion: a duo's partners move together. */
  readonly className?: string;
}

/**
 * A hero's picture. A duo hero is drawn from their two partners' own pictures, overlapped to save room.
 * In a fight the partner who leads stands in front, and the other steps back behind them, darker
 * and a little blurred; when the lead changes they trade places. Elsewhere they stand side by side, both in full view.
 */
export default function HeroImage({art, alt, lead, className}: IProps) {
  const partners = duoArt(art);
  if (!partners) { return <img className={className} src={art} alt={alt} draggable={false}/>; }
  return (
    <span className={lead ? 'duo-art duo-art-leading' : 'duo-art'} role='img' aria-label={alt}>
      {partners.map((partner, i) => {
        const place = lead ? (partner.id === lead ? 'duo-front' : 'duo-back') : `duo-still-${i}`;
        return (
          <img
            key={partner.id}
            className={[className, 'duo-partner', place].filter(Boolean).join(' ')}
            style={{'--duo-order': i} as CSSProperties}
            src={partner.art}
            alt=''
            draggable={false}
          />
        );
      })}
    </span>
  );
}
