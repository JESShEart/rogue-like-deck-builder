import {CSSProperties} from 'react';
import {duoArt, IPartnerArt} from './heroArt';
import './hero-image.component.css';

interface IProps {
  /** The hero's art, as their health stands (see artAtHealth). */
  readonly art: string;
  readonly alt: string;
  /** A duo hero in a fight: the partner in front. Left out, both stand side by side in full view. */
  readonly lead?: string;
  /** Classes for each picture, such as a battle motion: a duo's partners move together. */
  readonly className?: string;
  /** Stands the hero on the ground with a shadow under their feet (character.component.css), as in battle, the camp and the shop. */
  readonly grounded?: boolean;
  /** Classes for the ground shadow, such as a battle motion, so it moves with the hero. */
  readonly shadowClassName?: string;
}

/** The CSS variables that place one duo partner's shadow (see .duo-shadow). */
const shadowStyle = ({shadow}: IPartnerArt): CSSProperties => ({
  '--shadow-x': shadow?.shadowX ?? 0,
  '--shadow-y': shadow?.shadowY ?? 0,
  '--shadow-width': shadow?.shadowWidth ?? 1,
} as CSSProperties);

/**
 * A hero's picture. A duo hero is drawn from their two partners' own pictures, overlapped to save room.
 * In a fight the partner who leads stands in front, and the other steps back behind them, darker
 * and a little blurred; when the lead changes they trade places. Elsewhere they stand side by side, both in full view.
 * Grounded, a duo's partners each cast their own shadow, which moves with them, and both shadows lie under both pictures.
 */
export default function HeroImage({art, alt, lead, className, grounded, shadowClassName}: IProps) {
  const partners = duoArt(art);
  const shadowClasses = (...extra: string[]) => ['ground-shadow', ...extra, shadowClassName].filter(Boolean).join(' ');
  if (!partners) {
    const image = <img className={className} src={art} alt={alt} draggable={false}/>;
    return grounded ? <><span className={shadowClasses()} aria-hidden='true'/>{image}</> : image;
  }
  const placeOf = (partner: IPartnerArt, i: number) => (lead ? (partner.id === lead ? 'duo-front' : 'duo-back') : `duo-still-${i}`);
  return (
    <span className={lead ? 'duo-art duo-art-leading' : 'duo-art'} role='img' aria-label={alt}>
      {grounded && partners.map((partner, i) => (
        <span
          key={`shadow-${partner.id}`}
          className={shadowClasses('duo-shadow', placeOf(partner, i))}
          style={shadowStyle(partner)}
          aria-hidden='true'
        />
      ))}
      {partners.map((partner, i) => (
        <img
          key={partner.id}
          className={[className, 'duo-partner', placeOf(partner, i)].filter(Boolean).join(' ')}
          style={{'--duo-order': i} as CSSProperties}
          src={partner.art}
          alt=''
          draggable={false}
        />
      ))}
    </span>
  );
}
