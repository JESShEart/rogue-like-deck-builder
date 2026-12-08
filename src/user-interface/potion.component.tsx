import './potion.component.css';
import {POTION_ART, POTION_HELP} from './potionArt';
import {tip} from './tooltip';

/** The potion's picture. Where it sits sets its height. */
export function PotionImage() {
  return <img className='potion-art' src={POTION_ART} alt='' draggable={false}/>;
}

/** The potions on the hero's belt, for the status bar. */
export function PotionCount({potions}: {potions: number}) {
  const label = `${potions} health potion${potions === 1 ? '' : 's'}`;
  return (
    <span className='potion-count' {...tip(POTION_HELP, 'Health potion')} aria-label={label}>
      <PotionImage/>
      <span aria-hidden='true'>{potions}</span>
    </span>
  );
}
