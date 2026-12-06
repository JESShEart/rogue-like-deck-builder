import Icon from './icon.component';
import './title-screen.component.css';
import {pickSound} from './sound';

/** The game's name until the logo art arrives. */
export const GAME_TITLE = 'Dawnward';

interface IProps {
  readonly onStart: () => void;
}

/** The first screen: the three heroes on a hilltop at sunrise, the title and a start button. */
export default function TitleScreen({onStart}: IProps) {
  return (
    <div className='run title-screen'>
      <div className='title-screen-side'>
        {/* placeholder for the title logo image */}
        <h1 className='title-screen-logo'>{GAME_TITLE}</h1>
        <p className='title-screen-tagline'>A roguelike deck builder</p>
        <button className='title-screen-start' autoFocus onClick={() => { pickSound(); onStart(); }}>
          <Icon name='play'/> Start
        </button>
      </div>
    </div>
  );
}
