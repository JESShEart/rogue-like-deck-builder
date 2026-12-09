import {useEffect, useRef, useState} from 'react';
import GameButton from './game-button.component';
import Icon from './icon.component';
import {reducedMotion} from './motion';
import './title-screen.component.css';
import {installGame, updateGame, usePwa} from './pwa';
import {clickSound, startSound} from './sound';
import {tip} from './tooltip';
import {GAME_VERSION} from './version';

/** The game's name until the logo art arrives. */
export const GAME_TITLE = 'Dawnward';

/** How long the sunrise flash takes to fill the screen before the save slots appear. */
export const TITLE_EXIT_MS = 650;

interface IProps {
  readonly onStart: () => void;
}

/** The first screen: the three heroes on a hilltop at sunrise, the title and a start button. */
export default function TitleScreen({onStart}: IProps) {
  const [leaving, setLeaving] = useState(false);
  const {canInstall, canUpdate} = usePwa();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = () => {
    if (leaving) { return; }
    startSound();
    if (reducedMotion()) { onStart(); return; }
    setLeaving(true);
    timer.current = window.setTimeout(onStart, TITLE_EXIT_MS);
  };

  return (
    <div className={`run title-screen${leaving ? ' title-screen-leaving' : ''}`}>
      <div className='title-screen-side'>
        {/* placeholder for the title logo image */}
        <h1 className='title-screen-logo'>{GAME_TITLE}</h1>
        <p className='title-screen-tagline'>A roguelike deck builder</p>
        {/* eslint-disable-next-line no-restricted-syntax -- one-off: the title screen's Start plaque */}
        <button className='title-screen-start' aria-disabled={leaving} onClick={start}>
          <Icon name='play'/> Start
        </button>
      </div>
      <div className='title-screen-corner'>
        {canUpdate && (
          <GameButton
            size='small'
            {...tip('A new version of the game is ready. Your saved runs carry over.', 'Update')}
            onClick={() => { clickSound(); updateGame(); }}
          >
            <Icon name='update'/> Update
          </GameButton>
        )}
        {/* only while the browser offers it; it hides once the game is installed */}
        {canInstall && (
          <GameButton
            size='small'
            {...tip('Add the game to this device as an app, to play it offline.', 'Install')}
            onClick={() => { clickSound(); void installGame(); }}
          >
            <Icon name='install'/> Install
          </GameButton>
        )}
        <p className='title-screen-version'>v{GAME_VERSION}</p>
      </div>
      <div className='title-screen-sunrise' aria-hidden/>
    </div>
  );
}
