import {RefObject, useRef, useState} from 'react';
import {ICard} from '../engine/battle/ICard';
import './card.component.css';
import CardFace from './card-face.component';
import {cardClass} from './cardLook';
import './encyclopedia.component.css';
import {searchCards, searchKeywords} from './encyclopedia';
import GameButton from './game-button.component';
import Icon from './icon.component';
import {clickSound} from './sound';
import {useModal} from './useModal';

type Tab = 'keywords' | 'cards';

const TABS: {tab: Tab, label: string}[] = [
  {tab: 'keywords', label: 'Keywords'},
  {tab: 'cards', label: 'Cards'},
];

interface IProps {
  /** The cards to look up, such as every card the hero can hold in this run. */
  readonly cards: readonly ICard[];
  readonly onClose: () => void;
  /** The button that opened it, for focus to go back to. */
  readonly returnFocus?: RefObject<HTMLElement | null>;
}

/**
 * A reference the player can open mid-fight: what every rule word means, and every card,
 * with a search over both. It's a modal over the battle, closed with its button or Escape.
 */
export default function Encyclopedia({cards, onClose, returnFocus}: IProps) {
  const [tab, setTab] = useState<Tab>('keywords');
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useModal(ref, {initialFocus: searchRef, onClose, returnFocus});

  return (
    <div ref={ref} className='encyclopedia-backdrop' role='dialog' aria-modal='true' aria-label='Encyclopedia'>
      <section className='encyclopedia'>
        <header className='encyclopedia-header'>
          <h2><Icon name='encyclopedia'/> Encyclopedia</h2>
          <div className='encyclopedia-tabs' role='group' aria-label='Show'>
            {TABS.map((t) => (
              <GameButton
                key={t.tab}
                variant='toggle'
                size='small'
                pressed={tab === t.tab}
                onClick={() => { clickSound(); setTab(t.tab); }}
              >
                {t.label}
              </GameButton>
            ))}
          </div>
          <label className='encyclopedia-search'>
            <Icon name='search'/>
            <input
              ref={searchRef}
              type='search'
              value={query}
              placeholder={tab === 'keywords' ? 'Search keywords' : 'Search cards'}
              aria-label={tab === 'keywords' ? 'Search keywords' : 'Search cards'}
              spellCheck={false}
              autoComplete='off'
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <GameButton variant='icon' aria-label='Close' onClick={() => { clickSound(); onClose(); }}>
            <Icon name='close'/>
          </GameButton>
        </header>
        <div className='encyclopedia-body'>
          {tab === 'keywords' ? <Keywords query={query}/> : <Cards cards={cards} query={query}/>}
        </div>
      </section>
    </div>
  );
}

function Keywords({query}: {query: string}) {
  const sections = searchKeywords(query);
  if (!sections.length) { return <p className='encyclopedia-empty'>No keyword matches “{query.trim()}”.</p>; }
  return sections.map((section) => (
    <section key={section.title} className='encyclopedia-section'>
      <h3>{section.title}</h3>
      <dl className='encyclopedia-keywords'>
        {section.entries.map((entry) => (
          <div key={entry.label} className='encyclopedia-keyword'>
            <dt><Icon name={entry.icon}/> {entry.label}</dt>
            <dd>{entry.help}</dd>
          </div>
        ))}
      </dl>
    </section>
  ));
}

function Cards({cards, query}: {cards: readonly ICard[], query: string}) {
  const found = searchCards(cards, query);
  if (!found.length) { return <p className='encyclopedia-empty'>No card matches “{query.trim()}”.</p>; }
  return (
    <ul className='encyclopedia-cards'>
      {found.map((card) => (
        <li key={card.name}>
          <div className={cardClass(card)}><CardFace card={card}/></div>
        </li>
      ))}
    </ul>
  );
}
