import {IRun} from '../engine/run/IRun';
import {fitStyle} from './artFit';
import {useArtFade} from './artFade';
import './art-fade.css';
import './camp-hero.component.css';
import './character.component.css';
import './character-effect.component.css';
import {artAtHealth, heroArt, heroFit} from './heroArt';
import Icon from './icon.component';

/** How long a rest's heal plays on the hero at the camp, before the map shows. */
export const REST_HEAL_MS = 1600;

interface IProps {
  readonly run: IRun;
  /** Health a rest just gave back, while it plays. */
  readonly healed?: number;
}

/**
 * The hero standing by the campfire, drawn as in battle: the same art, size and ground shadow,
 * beaten up at low health. A rest heals them there: a green number rises over them while a soft
 * glow washes over them, and the damaged art fades to the healed one once they are past the threshold.
 */
export default function CampHero({run, healed}: IProps) {
  const art = artAtHealth(heroArt(run.heroId), run.health, run.maxHealth);
  const fade = useArtFade(art);
  return (
    <figure className='character-hero camp-hero' style={fitStyle(heroFit(art))}>
      <div className='portrait'>
        <span className='ground-shadow' aria-hidden='true'/>
        <img className={healed ? 'camp-hero-healed' : undefined} src={art} alt={run.heroName} draggable={false}/>
        {fade && (
          <span key={`fade-${fade.key}`} className='art-fade-out' aria-hidden='true'>
            <img src={fade.from} alt='' draggable={false}/>
          </span>
        )}
        {healed && (
          <div className='effect-amount heal camp-heal-pop' role='status'>
            <span className='effect-icon'><Icon name='heal'/></span>+{healed}
          </div>
        )}
      </div>
    </figure>
  );
}
