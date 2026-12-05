import {useMemo, useReducer, useState} from 'react';
import {IRun, NodeType, RunScreen} from '../engine/run/IRun';
import RunService, {MIN_DECK_SIZE} from '../engine/run/RunService';
import BattleComponent from './battle.component';
import './card.component.css';
import CardFace from './card-face.component';
import DeckViewer from './deck-viewer.component';
import {cardClass} from './cardLook';
import MapComponent from './map.component';
import {NODE_ICON, NODE_LABEL} from './nodeLabels';
import Icon from './icon.component';
import './run.component.css';
import {clickSound, pickSound} from './sound';
import {runReducer} from './runReducer';

interface IProps {
  initialRun: IRun;
  /** Picks the seed for a new run. */
  newSeed: () => number;
}

function RunStatus({run, onViewDeck}: {run: IRun, onViewDeck: () => void}) {
  return (
    <div className='run-status'>
      <span><Icon name='health'/> {run.health}/{run.maxHealth} HP</span>
      <button className='run-deck-button' onClick={() => { clickSound(); onViewDeck(); }}>
        <Icon name='draw'/> {run.deck.length} cards <span className='run-deck-button-hint'>View deck</span>
      </button>
      <span>Floor {run.path.length}/{run.map.floors.length}</span>
    </div>
  );
}

export default function RunComponent({initialRun, newSeed}: IProps) {
  const [run, dispatch] = useReducer(runReducer, initialRun);
  const [deckOpen, setDeckOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const status = <RunStatus run={run} onViewDeck={() => setDeckOpen(true)}/>;
  const deckViewer = deckOpen && (
    <DeckViewer cards={run.deck} title='Your deck' onClose={() => setDeckOpen(false)}/>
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
          onFinish={(finished) => dispatch({type: 'FINISH_BATTLE', battle: finished.battle})}
        />
      </div>
    );
  }

  if (run.screen === RunScreen.REWARD) {
    return (
      <div className='run run-panel'>
        {status}
        <h2>Choose a card to add to your deck</h2>
        <div className='reward-choices'>
          {(run.rewardChoices || []).map((card, i) => (
            <button
              key={i}
              className='reward-card'
              onClick={() => { pickSound(); dispatch({type: 'CHOOSE_REWARD', card}); }}
            >
              <div className={cardClass(card)}><CardFace card={card}/></div>
            </button>
          ))}
        </div>
        <button className='skip' onClick={() => { clickSound(); dispatch({type: 'CHOOSE_REWARD'}); }}>Skip</button>
        {deckViewer}
      </div>
    );
  }

  if (run.screen === RunScreen.REST) {
    const heal = RunService.restHealAmount(run);
    const canRemove = RunService.canRemoveCard(run);
    return (
      <div className='run run-panel'>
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
        {removing && (
          <DeckViewer
            cards={run.deck}
            title='Remove a card'
            onClose={() => setRemoving(false)}
            pick={{verb: 'Remove', onPick: (cardName) => {
              pickSound();
              setRemoving(false);
              dispatch({type: 'REMOVE_CARD', cardName});
            }}}
          />
        )}
        {deckViewer}
      </div>
    );
  }

  if (run.screen === RunScreen.WON || run.screen === RunScreen.LOST) {
    const won = run.screen === RunScreen.WON;
    return (
      <div className='run run-panel'>
        <h1>{won ? 'You defeated the Overlord!' : 'Your run is over'}</h1>
        <p>
          {won
            ? `You won with ${run.health}/${run.maxHealth} HP and a deck of ${run.deck.length} cards.`
            : `You fell on floor ${run.path.length} of ${run.map.floors.length}.`}
        </p>
        <button className='new-run' onClick={() => { clickSound(); dispatch({type: 'NEW_RUN', seed: newSeed()}); }}>New run</button>
      </div>
    );
  }

  return (
    <div className='run run-panel'>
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
