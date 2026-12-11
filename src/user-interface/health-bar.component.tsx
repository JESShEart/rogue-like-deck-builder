import {IForecast} from '../engine/battle/Forecast';
import {ICharacter} from '../engine/battle/ICharacter';
import './health-bar.component.css';

interface IProps {
  character: ICharacter;
  /**
   * Health about to be lost (the enemies' planned moves). What is sure to go is striped at the end
   * of the bar; what might go too, if confused enemies hit the hero, is striped faintly before it.
   */
  incoming?: IForecast;
}

const percentOf = (value: number, max: number) => (max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0);

/** What the bar says is about to go: "−6", or "−6 to 16" (or "up to −16") when confused enemies might hit too. */
function lossText(loss: number, worst: number): string {
  if (worst === loss) { return `−${loss}`; }
  return loss > 0 ? `−${loss} to ${worst}` : `up to −${worst}`;
}

/**
 * Health as a bar that does not rely on telling colors apart: the filled part
 * is bright, the empty part near black, a white edge marks where health ends,
 * and the whole bar is outlined. Health about to be lost is striped over the end
 * of the fill, and health that might be lost is striped faintly before that.
 */
export default function HealthBarComponent({character, incoming}: IProps) {
  const {health, maxHealth} = character;
  // The numbers say the whole damage, even past the health that is left, so a lethal turn
  // shows how far short the block falls. The stripes stop at the health that is left.
  const loss = Math.max(0, incoming?.sure ?? 0);
  const worst = Math.max(loss, incoming?.worst ?? 0);
  const lethal = loss > 0 && loss >= health;
  const lossShown = Math.min(loss, health);
  const worstShown = Math.min(worst, health);
  // The fill always shows the health the hero has, so it only moves when that changes. The preview
  // is drawn over the end of it, so when the preview clears nothing grows back: the stripes just go.
  const percent = percentOf(health, maxHealth);
  const keptPercent = percentOf(health - lossShown, maxHealth);
  const lossPercent = percentOf(lossShown, maxHealth);
  const maybePercent = percentOf(worstShown - lossShown, maxHealth);
  const sure = loss > 0 ? `about to lose ${loss}` : '';
  const about = worst > loss ? [sure, `maybe up to ${worst}`].filter((part) => part).join(', ') : sure;
  return (
    <div>
      <div
        className={lethal ? 'health-bar health-bar-lethal' : 'health-bar'}
        role='progressbar'
        aria-label={`${character.name} health`}
        aria-valuemin={0}
        aria-valuemax={maxHealth}
        aria-valuenow={health}
        aria-valuetext={worst > 0 ? `${health} of ${maxHealth}, ${about}` : undefined}
      >
        <div className={percent < 100 && percent > 0 ? 'health-fill with-edge' : 'health-fill'} style={{width: `${percent}%`}}/>
        {worstShown > lossShown && (
          <div className='health-maybe-bar' style={{left: `${keptPercent - maybePercent}%`, width: `${maybePercent}%`}}/>
        )}
        {lossShown > 0 && <div className='health-incoming-bar' style={{left: `${keptPercent}%`, width: `${lossPercent}%`}}/>}
      </div>
      <div className='health-text'>
        {health}/{maxHealth} HP
        {worst > 0 && <span className='health-incoming'>{lossText(loss, worst)}</span>}
      </div>
    </div>
  );
}
