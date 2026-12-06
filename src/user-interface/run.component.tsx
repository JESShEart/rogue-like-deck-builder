import {useEffect, useMemo, useReducer, useState} from 'react';
import {IRun, NodeType, RunScreen} from '../engine/run/IRun';
import RunService, {MAX_DECK_SIZE, MIN_DECK_SIZE} from '../engine/run/RunService';
import BattleComponent from './battle.component';
import {backdropStyle} from './battleBackgrounds';
import './card.component.css';
import CardFace from './card-face.component';
import DeckViewer from './deck-viewer.component';
import {cardClass} from './cardLook';
import {heroArt} from './heroArt';
import {findHero} from '../engine/data/Heroes';
import MapComponent from './map.component';
import {useMusic} from './music';
import {NODE_ICON, NODE_LABEL} from './nodeLabels';
import Icon from './icon.component';
import './run.component.css';
import {clickSound, pickSound} from './sound';
import {runReducer} from './runReducer';

interface IProps {
  readonly initialRun: IRun;
  /** Called with the run each time it changes, to autosave it. */
  readonly onChange?: (run: IRun) => void;
  /** Back to the save slots. */
  readonly onExit: () => void;
}

function RunStatus({run, onViewDeck, onExit}: {run: IRun, onViewDeck: () => void, onExit: () => void}) {
  return (
    <div className='run-status'>
      <span className='run-hero-name'>{run.heroName}</span>
      <span><Icon name='health'/> {run.health}/{run.maxHealth} HP</span>
      <button className='run-deck-button' onClick={() => { clickSound(); onViewDeck(); }}>
        <Icon name='draw'/> {run.deck.length} cards <span className='run-deck-button-hint'>View deck</span>
      </button>
      <span>Stage {run.path.length}/{run.map.floors.length}</span>
      <button className='run-exit-button' onClick={() => { clickSound(); onExit(); }}>Save &amp; quit</button>
    </div>
  );
}

export default function RunComponent({initialRun, onChange, onExit}: IProps) {
  const [run, dispatch] = useReducer(runReducer, initialRun);
  const [deckOpen, setDeckOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const owner = {heroClass: findHero(run.heroId)?.title ?? 'Hero', heroId: run.heroId};
  useMusic(run.screen === RunScreen.BATTLE ? 'battle' : 'map');
  const status = <RunStatus run={run} onViewDeck={() => setDeckOpen(true)} onExit={onExit}/>;

  // autosave: every change to the run is a safe point, including arriving at a fight,
  // so reloading during a battle restarts that battle
  useEffect(() => { onChange?.(run); }, [run, onChange]);
  const deckViewer = deckOpen && (
    <DeckViewer cards={run.deck} title='Your deck' owner={owner} onClose={() => setDeckOpen(false)}/>
  );
  /** Picks a card to remove. It stays open after beating the boss, so several can go. */
  const remover = (title: string, stayOpen = false) => removing && (
    <DeckViewer
      cards={run.deck}
      title={title}
      owner={owner}
      onClose={() => setRemoving(false)}
      pick={{
        blocked: RunService.canRemoveCard(run) ? undefined : `Your deck is at the ${MIN_DECK_SIZE} card minimum.`,
        onPick: (cardName) => {
          pickSound();
          if (!stayOpen) { setRemoving(false); }
          dispatch({type: 'REMOVE_CARD', cardName});
        },
        verb: 'Remove',
      }}
    />
  );

  // a new battle each time the player steps onto a fight
  const battleKey = run.screen === RunScreen.BATTLE ? `${run.currentNodeId}:${run.battleSeed}` : undefined;
  const battle = useMemo(
    () => (battleKey ? RunService.createBattle(run) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [battleKey],
  );

  if (run.screen === RunScreen.BATTLE && battle) {
    const node = RunService.currentNode(run);
    return (
      <div className='run'>
        <BattleComponent
          key={battleKey}
          title={<>{node && <Icon name={NODE_ICON[node.type]}/>} {run.encounterName || ''}</>}
          initialState={battle}
          background={node?.background}
          heroArt={heroArt(run.heroId)}
          onFinish={(finished) => dispatch({type: 'FINISH_BATTLE', battle: finished.battle})}
        />
      </div>
    );
  }

  if (run.screen === RunScreen.REWARD) {
    const full = RunService.deckFull(run);
    // the spoils of the fight just won, over the place it was fought
    return (
      <div className='run run-panel run-backdrop run-reward-screen' style={backdropStyle(RunService.currentNode(run)?.background)}>
        {status}
        <h2>Choose a card to add to your deck</h2>
        {full
          ? (
            <div className='deck-full'>
              <p>
                Your deck is full. It can hold at most {MAX_DECK_SIZE} cards.
                Remove a card to make room, or skip this reward.
              </p>
              <button onClick={() => { clickSound(); setRemoving(true); }}><Icon name='remove'/> Remove a card</button>
            </div>
          )
          : run.message && <p className='run-message'>{run.message}</p>}
        <div className={full ? 'reward-choices reward-choices-full' : 'reward-choices'}>
          {(run.rewardChoices || []).map((card, i) => (
            <button
              key={i}
              className='reward-card'
              disabled={full}
              onClick={() => { pickSound(); dispatch({type: 'CHOOSE_REWARD', card}); }}
            >
              <div className={cardClass(card)}><CardFace card={card}/></div>
            </button>
          ))}
        </div>
        <button className='skip' onClick={() => { clickSound(); dispatch({type: 'CHOOSE_REWARD'}); }}>Skip</button>
        {remover('Make room in your deck')}
        {deckViewer}
      </div>
    );
  }

  if (run.screen === RunScreen.REST) {
    const heal = RunService.restHealAmount(run);
    const canRemove = RunService.canRemoveCard(run);
    return (
      <div className='run run-panel run-backdrop run-rest-screen'>
        {status}
        <h2>A quiet campfire. Choose one.</h2>
        <div className='rest-choices'>
          <button className='rest-choice' onClick={() => { pickSound(); dispatch({type: 'REST'}); }}>
            <Icon name='heal'/>
            <strong>Rest</strong>
            <span>{heal > 0 ? `Recover ${heal} HP` : 'Already at full HP'}</span>
          </button>
          <button
            className='rest-choice'
            disabled={!canRemove}
            onClick={() => { clickSound(); setRemoving(true); }}
          >
            <Icon name='remove'/>
            <strong>Remove a card</strong>
            <span>{canRemove ? 'Take one card out of your deck' : `Your deck can't go below ${MIN_DECK_SIZE} cards`}</span>
          </button>
        </div>
        {remover('Remove a card')}
        {deckViewer}
      </div>
    );
  }

  if (run.screen === RunScreen.WON || run.screen === RunScreen.LOST) {
    const won = run.screen === RunScreen.WON;
    return (
      <div
        className={`run run-panel run-backdrop ${won ? 'run-won' : 'run-lost'}`}
        style={won ? undefined : backdropStyle(RunService.currentNode(run)?.background)}
      >
        <h1>{won ? 'You defeated the Overlord!' : 'Your run is over'}</h1>
        <p>
          {won
            ? `You won with ${run.health}/${run.maxHealth} HP and a deck of ${run.deck.length} cards.`
            : `You fell at stage ${run.path.length} of ${run.map.floors.length}.`}
        </p>
        {won && run.message && <p className='run-message'>{run.message}</p>}
        <div className='run-end-buttons'>
          {won && (
            <button className='new-run' onClick={() => { clickSound(); setRemoving(true); }}>
              <Icon name='remove'/> Manage your deck
            </button>
          )}
          <button className='new-run' onClick={() => { clickSound(); onExit(); }}>Back to save slots</button>
        </div>
        {won && remover('Manage your deck', true)}
      </div>
    );
  }

  return (
    <div className='run run-panel run-map-screen'>
      <figure className='run-map-hero'>
        <img src={heroArt(run.heroId)} alt={run.heroName} draggable={false}/>
      </figure>
      {status}
      <h2>{run.path.length ? 'Choose your next stop' : 'Choose your path'}</h2>
      {run.message && <p className='run-message'>{run.message}</p>}
      <MapComponent
        map={run.map}
        path={run.path}
        available={RunService.availableNodes(run)}
        onChoose={(nodeId) => dispatch({type: 'CHOOSE_NODE', nodeId})}
      />
      <div className='map-legend'>
        {Object.values(NodeType).map((type) => (
          <span key={type}><Icon name={NODE_ICON[type]} className={`node-icon-${type.toLowerCase()}`}/> {NODE_LABEL[type]}</span>
        ))}
      </div>
      {deckViewer}
    </div>
  );
}
