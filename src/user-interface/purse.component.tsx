import {useState} from 'react';
import {COIN_ART, PURSE_ART} from './goldArt';
import './purse.component.css';

/**
 * The gold the hero carries, for the status bar. The count shines and the purse
 * gives a little hop each time gold comes in. `unit` spells out "gold" after the count.
 */
export default function Purse({gold, unit = false}: {gold: number; unit?: boolean}) {
  const [seen, setSeen] = useState(gold);
  const [gain, setGain] = useState(0);
  if (gold !== seen) {
    setSeen(gold);
    if (gold > seen) { setGain(gain + 1); }
  }
  return (
    <span key={gain} className={gain ? 'purse purse-gained' : 'purse'} aria-label={`${gold} gold`}>
      <img src={PURSE_ART} alt='' draggable={false}/>
      <span aria-hidden='true'>{unit ? `${gold} gold` : gold}</span>
    </span>
  );
}

/** An amount of gold paid or on offer, such as "+15" beside a coin. */
export function GoldAmount({amount, sign = false}: {amount: number; sign?: boolean}) {
  return (
    <span className='gold-amount' aria-label={`${amount} gold`}>
      <img src={COIN_ART} alt='' draggable={false}/>
      <span aria-hidden='true'>{sign ? `+${amount}` : amount}</span>
    </span>
  );
}
