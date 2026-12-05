import {useState} from 'react';
import IHistory from '../engine/battle/IHistory';
import './time-travel.component.css';

interface IProps {
  history: IHistory;
  timeTravel: () => void;
  goBack: () => void;
  goForward: () => void;
  resume: () => void;
}

/**
 * A small corner panel for stepping back and forth through the battle's
 * history. It's a tech demo rather than a game feature, so it stays out of the way.
 * Instead of floating tooltips, a button's help shows in the panel's own status line.
 */
export default function TimeTravelComponent({history, timeTravel, goBack, goForward, resume}: IProps) {
  const {index, timeline, timeTraveling} = history;
  const atStart = index === 0;
  const atEnd = index === timeline.length - 1;
  const [hovered, setHovered] = useState<string | null>(null);
  // the help for a button, shown in the status line while it is hovered or focused
  const hintFor = (text: string) => ({
    onPointerEnter: () => setHovered(text),
    onPointerLeave: () => setHovered(null),
    onFocus: () => setHovered(text),
    onBlur: () => setHovered(null),
  });
  // a disabled button has nothing to explain, even if it became disabled while hovered
  const disabledHints = [atStart && 'Back one step', atEnd && 'Forward one step'];
  const hint = hovered && !disabledHints.includes(hovered) ? hovered : null;
  const status = timeTraveling ? `Step ${index + 1} of ${timeline.length}` : 'Live';
  const statusClass = hint ? 'time-travel-hint' : timeTraveling ? '' : 'time-travel-live';
  return (
    <div className={timeTraveling ? 'time-travel-panel active' : 'time-travel-panel'}>
      <div className='time-travel-title'>⏳ Time travel</div>
      {/* both states use the same three rows, so the panel never changes size */}
      <div className='time-travel-status' aria-live='polite'>
        <span className={statusClass}>{hint ?? status}</span>
      </div>
      <div className='time-travel-buttons'>
        {timeTraveling ? (
          <>
            <button onClick={goBack} disabled={atStart} aria-label='Back one step' {...hintFor('Back one step')}>◀</button>
            <button onClick={() => { setHovered(null); resume(); }} className='resume' {...hintFor('Play on from here')}>Resume</button>
            <button
              onClick={goForward}
              disabled={atEnd}
              aria-label='Forward one step'
              {...hintFor('Forward one step')}
            >
              ▶
            </button>
          </>
        ) : (
          <button className='time-travel-start' onClick={() => { setHovered(null); timeTravel(); }} {...hintFor('Step back in time')}>
            ⏪ Rewind
          </button>
        )}
      </div>
    </div>
  );
}
