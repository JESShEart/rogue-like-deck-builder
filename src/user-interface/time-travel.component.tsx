import IHistory from '../engine/battle/IHistory';
import './time-travel.component.css';
import {tip} from './tooltip';

const REWIND_HELP = 'Step back through this battle, then play on from any point.';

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
 */
export default function TimeTravelComponent({history, timeTravel, goBack, goForward, resume}: IProps) {
  const {index, timeline, timeTraveling} = history;
  return (
    <div className={timeTraveling ? 'time-travel-panel active' : 'time-travel-panel'}>
      <div className='time-travel-title'>⏳ Time travel</div>
      {/* both states use the same three rows, so the panel never changes size */}
      <div className='time-travel-status'>
        {timeTraveling ? `Step ${index + 1} of ${timeline.length}` : <span className='time-travel-live'>Live</span>}
      </div>
      <div className='time-travel-buttons'>
        {timeTraveling ? (
          <>
            <button onClick={goBack} disabled={index === 0} aria-label='Back' {...tip('Back one step')}>◀</button>
            <button onClick={resume} className='resume' {...tip('Play on from here. Later steps are dropped.')}>Resume</button>
            <button onClick={goForward} disabled={index === timeline.length - 1} aria-label='Forward' {...tip('Forward one step')}>
              ▶
            </button>
          </>
        ) : (
          <button className='time-travel-start' onClick={timeTravel} {...tip(REWIND_HELP)}>
            ⏪ Rewind
          </button>
        )}
      </div>
    </div>
  );
}
