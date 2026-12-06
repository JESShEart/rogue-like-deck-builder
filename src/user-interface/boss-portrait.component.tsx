import {BOSS_ENCOUNTERS} from '../engine/data/Encounters';
import {backgroundStyle} from './battleBackgrounds';
import {enemyArt} from './enemyArt';
import Icon from './icon.component';
import './boss-portrait.component.css';
import {tip} from './tooltip';

/** Every run ends with the one boss there is for now. */
const BOSS = BOSS_ENCOUNTERS[0];

/**
 * The run's goal, shown on the map: a round portrait of the boss in the place
 * you'll fight him, with the map's boss crown set on its rim.
 */
export default function BossPortrait({background}: {background?: string}) {
  return (
    <figure className='boss-portrait' {...tip('Waiting at the end of the map.', BOSS.name)}>
      <span className='boss-portrait-window' style={backgroundStyle(background)}>
        <img src={enemyArt(BOSS.enemies[0].name)} alt='' draggable={false}/>
      </span>
      <span className='boss-portrait-crown' aria-hidden='true'><Icon name='boss'/></span>
      <figcaption>{BOSS.name}</figcaption>
    </figure>
  );
}
