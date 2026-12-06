import {useState} from 'react';
import IHistory from '../engine/battle/IHistory';
import {clickSound} from './sound';
import './game-button.css';
import './time-travel.component.css';
import Icon from './icon.component';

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
  // After a click the status line shows the step count, even if a new button
  // appears under the pointer (Rewind turns into Resume). Hints come back once
  // the pointer leaves a button. Touch taps never show hints.
  const [quiet, setQuiet] = useState(false);
  const hintFor = (text: string) => ({
    onPointerEnter: (event: React.PointerEvent) => { if (event.pointerType === 'mouse') { setHovered(text); } },
    onPointerLeave: (event: React.PointerEvent) => {
      setHovered(null);
      // a button removed by the click (Rewind) "leaves" too; that doesn't count
      if (event.currentTarget.isConnected) { setQuiet(false); }
    },
    onFocus: (event: React.FocusEvent) => { if (event.currentTarget.matches(':focus-visible')) { setHovered(text); } },
    onBlur: () => setHovered(null),
    onClickCapture: () => { clickSound(); setQuiet(true); },
  });
  // a disabled button has nothing to explain, even if it became disabled while hovered
  const disabledHints = [atStart && 'Back one step', atEnd && 'Forward one step'];
  const hint = hovered && !quiet && !disabledHints.includes(hovered) ? hovered : null;
  const status = timeTraveling ? `Step ${index + 1} of ${timeline.length}` : 'Live';
  const statusClass = hint ? 'time-travel-hint' : timeTraveling ? '' : 'time-travel-live';
  return (
    <div className={timeTraveling ? 'time-travel-panel active' : 'time-travel-panel'}>
      <div className='time-travel-title'><Icon name='timeTravel'/> Time travel</div>
      {/* both states use the same three rows, so the panel never changes size */}
      <div className='time-travel-status' aria-live='polite'>
        <span className={statusClass}>{hint ?? status}</span>
      </div>
      {/* a new key swaps in fresh buttons, so Rewind isn't reused as Back under the pointer */}
      <div className='time-travel-buttons' key={timeTraveling ? 'traveling' : 'live'}>
        {timeTraveling ? (
          <>
            <button
              className='game-button'
              onClick={goBack}
              disabled={atStart}
              aria-label='Back one step'
              {...hintFor('Back one step')}
            >
              <Icon name='back'/>
            </button>
            <button onClick={resume} className='resume game-button' {...hintFor('Play on from here')}>Resume</button>
            <button
              className='game-button'
              onClick={goForward}
              disabled={atEnd}
              aria-label='Forward one step'
              {...hintFor('Forward one step')}
            >
              <Icon name='forward'/>
            </button>
          </>
        ) : (
          <button className='time-travel-start game-button' onClick={timeTravel} {...hintFor('Step back in time')}>
            <Icon name='rewind'/> Rewind
          </button>
        )}
      </div>
    </div>
  );
}
