import {useCallback, useEffect, useReducer} from 'react';
import BattleTesterService from '../engine/battle/BattleTesterService';
import {BattleOutcome} from '../engine/battle/IBattle';
import IBattleHistory from '../engine/battle/IBattleHistory';
import './battle.component.css';
import {battleReducer, tickDelay} from './battleReducer';
import CharacterComponent from './character.component';
import HandComponent from './hand.component';
import ManaBarComponent from './mana-bar.component';
import PhaseComponent from './phase.component';
import TimeTravelComponent from './time-travel.component';
import {DROP_TARGET_ATTRIBUTE, useCardDrag} from './useCardDrag';

interface IProps {
  initialState: IBattleHistory;
  /** Makes a fresh battle for the "Play again" button. */
  createBattle?: () => IBattleHistory;
}

export default function BattleComponent({initialState, createBattle}: IProps) {
  const [state, dispatch] = useReducer(battleReducer, initialState);
  const {battle, history} = state;

  // Advance the battle on its own (effects, enemy phases) one step at a time.
  // Any new state cancels the pending step, so it never acts on stale data.
  const delay = tickDelay(state);
  useEffect(() => {
    if (delay === undefined) { return; }
    const timeout = setTimeout(() => dispatch({type: 'TICK'}), delay);
    return () => clearTimeout(timeout);
  }, [state, delay]);

  const isValidTarget = useCallback(
    (cardId: number, targetId: number) => BattleTesterService.isValidTarget(battle, cardId, targetId),
    [battle],
  );
  const playCard = useCallback(
    (cardId: number, targetId: number) => dispatch({type: 'PLAY_CARD', cardId, targetId}),
    [],
  );
  const {drag, handlersFor} = useCardDrag(battle.hand, isValidTarget, playCard);
  const isPlayable = (cardId: number) =>
    BattleTesterService.isPlayerTurn(battle) && BattleTesterService.canAfford(battle, cardId);

  const renderCharacter = (id: number) => (
    <CharacterComponent
      key={id}
      character={battle.characterMap[id]}
      effect={battle.activeEffect}
      highlighted={drag?.targetId === id}
    />
  );

  const showOutcome = battle.outcome && !battle.activeEffect && !history.timeTraveling;

  return (
    <div
      className='battlefield'
      // dropping an untargeted card anywhere on the battlefield plays it on the hero
      {...{[DROP_TARGET_ATTRIBUTE]: battle.hero}}
    >
      <div className='characters'>
        {renderCharacter(battle.hero)}
        {battle.enemyList.map(renderCharacter)}
      </div>
      <HandComponent
        hand={battle.hand.map((id) => battle.cardMap[id])}
        drag={drag}
        handlersFor={handlersFor}
        isPlayable={isPlayable}
      />
      <ManaBarComponent
        mana={battle.mana}
        maxMana={battle.maxMana}
      />
      <TimeTravelComponent
        history={history}
        timeTravel={() => dispatch({type: 'TIME_TRAVEL'})}
        goBack={() => dispatch({type: 'GO_BACK'})}
        goForward={() => dispatch({type: 'GO_FORWARD'})}
        resume={() => dispatch({type: 'RESUME'})}
      />
      <button
        onClick={() => dispatch({type: 'END_TURN'})}
        disabled={!BattleTesterService.isPlayerTurn(battle)}
      >
        End Turn
      </button>
      Turn {battle.turn}
      <span className='pile-counts'>
        Draw pile {battle.deck.length} · Discard {battle.discardPile.length}
      </span>
      <div>
        <PhaseComponent phase={battle.phase}/>
      </div>
      {showOutcome && (
        <div className='outcome' role='dialog' aria-label='Battle over'>
          <div className='outcome-title'>{battle.outcome === BattleOutcome.WON ? 'Victory!' : 'Defeat'}</div>
          {createBattle && (
            <button onClick={() => dispatch({type: 'RESTART', state: createBattle()})}>
              Play again
            </button>
          )}
        </div>
      )}
    </div>
  );
}

