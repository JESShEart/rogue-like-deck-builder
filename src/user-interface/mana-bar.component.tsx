import './mana-bar.component.css';

interface IProps {
  mana: number;
  maxMana: number;
}

/**
 * Energy as a row of segments: bright filled pills for energy left, dark
 * outlined pills for energy spent, plus the count as a number.
 */
export default function ManaBarComponent({mana, maxMana}: IProps) {
  const segments = Math.max(mana, maxMana);
  return (
    <div
      className='mana-bar'
      role='meter'
      aria-label='Energy'
      aria-valuemin={0}
      aria-valuemax={segments}
      aria-valuenow={mana}
    >
      <div className='mana-header'>
        <span className='mana-title'>Energy</span>
        <span className='mana-count'>{mana}<span className='mana-max'> / {maxMana}</span></span>
      </div>
      <div className='mana-segments'>
        {Array.from({length: segments}, (_, i) => (
          <div key={i} className={i < mana ? 'mana-segment full' : 'mana-segment empty'}>
            <div className='mana-fill'/>
          </div>
        ))}
      </div>
    </div>
  );
}
