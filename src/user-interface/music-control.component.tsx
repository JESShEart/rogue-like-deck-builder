import Icon from './icon.component';
import './music-control.component.css';
import {setMusicMuted, setMusicVolume, useMusicSettings} from './music';
import {clickSound} from './sound';

/**
 * The music button in the stage's top right corner, on every screen. Pressing
 * it mutes or unmutes the music; the sound effects keep playing either way.
 * Hovering or focusing it shows a volume slider.
 */
export default function MusicControl() {
  const {muted, volume} = useMusicSettings();
  return (
    <div className={`music-control${muted ? ' music-control-muted' : ''}`}>
      <input
        className='music-volume'
        type='range'
        min={0}
        max={100}
        value={Math.round(volume * 100)}
        aria-label='Music volume'
        onChange={(e) => {
          setMusicVolume(Number(e.target.value) / 100);
          if (muted) { setMusicMuted(false); }
        }}
      />
      <button
        className='music-toggle'
        aria-pressed={muted}
        aria-label={muted ? 'Unmute music' : 'Mute music'}
        title={muted ? 'Music off' : 'Music on'}
        onClick={() => { clickSound(); setMusicMuted(!muted); }}
      >
        <Icon name={muted ? 'musicOff' : 'music'}/>
      </button>
    </div>
  );
}
