import {ICharacter} from '../engine/battle/ICharacter';
import './health-bar.component.css';

interface IProps {
  character: ICharacter;
  /** Health about to be lost (the enemies' planned moves), shown as a striped end of the bar. */
  incoming?: number;
}

const percentOf = (value: number, max: number) => (max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0);

/**
 * Health as a bar that does not rely on telling colors apart: the filled part
 * is bright, the empty part near black, a white edge marks where health ends,
 * and the whole bar is outlined. Health about to be lost is striped.
 */
export default function HealthBarComponent({character, incoming = 0}: IProps) {
  const {health, maxHealth} = character;
  const loss = Math.max(0, Math.min(incoming, health));
  const lethal = loss > 0 && loss >= health;
  const percent = percentOf(health - loss, maxHealth);
  const lossPercent = percentOf(loss, maxHealth);
  return (
    <div>
      <div
        className={lethal ? 'health-bar health-bar-lethal' : 'health-bar'}
        role='progressbar'
        aria-label={`${character.name} health`}
        aria-valuemin={0}
        aria-valuemax={maxHealth}
        aria-valuenow={health}
        aria-valuetext={loss > 0 ? `${health} of ${maxHealth}, about to lose ${loss}` : undefined}
      >
        <div className={percent < 100 && percent > 0 ? 'health-fill with-edge' : 'health-fill'} style={{width: `${percent}%`}}/>
        {loss > 0 && <div className='health-incoming-bar' style={{left: `${percent}%`, width: `${lossPercent}%`}}/>}
      </div>
      <div className='health-text'>
        {health}/{maxHealth} HP
        {loss > 0 && <span className='health-incoming'>−{loss}</span>}
      </div>
    </div>
  );
}
