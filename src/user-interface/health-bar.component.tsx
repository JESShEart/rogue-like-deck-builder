import {ICharacter} from '../engine/battle/ICharacter';
import './health-bar.component.css';

interface IProps {
  character: ICharacter;
}

/**
 * Health as a bar that does not rely on telling colors apart: the filled part
 * is bright, the empty part near black, a white edge marks where health ends,
 * and the whole bar is outlined.
 */
export default function HealthBarComponent({character}: IProps) {
  const percent = character.maxHealth > 0 ? Math.max(0, Math.min(100, (character.health / character.maxHealth) * 100)) : 0;
  return (
    <div>
      <div
        className='health-bar'
        role='progressbar'
        aria-label={`${character.name} health`}
        aria-valuemin={0}
        aria-valuemax={character.maxHealth}
        aria-valuenow={character.health}
      >
        <div className={percent < 100 && percent > 0 ? 'health-fill with-edge' : 'health-fill'} style={{width: `${percent}%`}}/>
      </div>
      <div className='health-text'>
        {character.health}/{character.maxHealth} HP
      </div>
    </div>
  );
}
