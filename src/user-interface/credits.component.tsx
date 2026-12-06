import {ReactNode, useCallback, useEffect, useRef, useState} from 'react';
import './credits.component.css';
import GameButton from './game-button.component';
import Icon from './icon.component';
import {clickSound} from './sound';
import {tip} from './tooltip';

const REPO_URL = 'https://github.com/JESShEart/rogue-like-deck-builder';
const AUTHOR_URL = 'https://github.com/JESShEart';

/** The music tracks, as credited in src/user-interface/music/CREDITS.md. */
const TRACKS = [
  {title: 'Calming RPG Town Theme', composer: 'Destin715', url: 'https://opengameart.org/content/calming-rpg-town-theme'},
  {title: 'Fantasy - Grasslands', composer: 'Doge', url: 'https://opengameart.org/content/fantasy-grasslands'},
  {
    title: 'Heartfelt Battle',
    composer: 'request',
    url: 'https://opengameart.org/content/heartfelt-battle-loopable-fantasy-stringspianohorn',
  },
] as const;

function Link({href, children}: {href: string, children: ReactNode}) {
  return <a href={href} target='_blank' rel='noopener noreferrer'>{children}</a>;
}

/**
 * The credits: who made the game, and where its art, music, sounds and icons
 * came from. Closes with its close button, Escape, or a click outside it.
 */
export function CreditsPanel({onClose}: {onClose: () => void}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { onClose(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className='credits-backdrop'
      role='dialog'
      aria-modal='true'
      aria-labelledby='credits-title'
      onClick={(e) => { if (e.target === e.currentTarget) { onClose(); } }}
    >
      <section className='credits-panel'>
        <GameButton
          ref={closeRef}
          variant='icon'
          className='credits-close'
          aria-label='Close credits'
          onClick={() => { clickSound(); onClose(); }}
        >
          <Icon name='close'/>
        </GameButton>
        <h2 id='credits-title'>Dawnward</h2>
        <p className='credits-tagline'>A roguelike deck builder</p>

        <dl className='credits-list'>
          <dt>Created by</dt>
          <dd>
            Jesse Hart, who built the original foundation of the game.
            <span className='credits-links'>
              <Link href={AUTHOR_URL}>GitHub <Icon name='external'/></Link>
              <Link href={REPO_URL}>Source code <Icon name='external'/></Link>
            </span>
          </dd>

          <dt>Built with</dt>
          <dd><Link href='https://www.anthropic.com/claude'>Claude</Link>, by Anthropic.</dd>

          <dt>Art</dt>
          <dd>Hero and enemy art and backgrounds generated from text-only prompts with Flux 3 Klein 5.6B.</dd>

          <dt>Music</dt>
          <dd>
            <ul className='credits-tracks'>
              {TRACKS.map((t) => (
                <li key={t.title}><Link href={t.url}>{t.title}</Link> by {t.composer}</li>
              ))}
            </ul>
            From <Link href='https://opengameart.org'>OpenGameArt</Link>, dedicated to the public domain
            under <Link href='https://creativecommons.org/publicdomain/zero/1.0/'>CC0 1.0</Link>.
          </dd>

          <dt>Sound effects</dt>
          <dd>Synthesized in code for this game.</dd>

          <dt>Icons</dt>
          <dd>
            <Link href='https://lucide.dev'>Lucide</Link>, ISC License, some derived
            from <Link href='https://feathericons.com'>Feather</Link>, MIT License.
          </dd>
        </dl>
      </section>
    </div>
  );
}

/**
 * The info button beside the music button, on every screen. Pressing it opens
 * the credits.
 */
export default function CreditsControl() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  return (
    <>
      <div className='credits-control'>
        <GameButton
          ref={buttonRef}
          variant='icon'
          className='credits-toggle'
          aria-label='Credits'
          aria-haspopup='dialog'
          {...tip('Who made the game, and where its art and music came from.', 'Credits', {place: 'side'})}
          onClick={() => { clickSound(); setOpen(true); }}
        >
          <Icon name='info'/>
        </GameButton>
      </div>
      {open && <CreditsPanel onClose={close}/>}
    </>
  );
}
