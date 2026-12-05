import {useCallback, useEffect, useReducer} from 'react';
import {Phase} from '../engine/battle/IBattle';
import IBattleHistory from '../engine/battle/IBattleHistory';
import {CharacterType} from '../engine/battle/ICharacter';
import './battle.component.css';
import {battleReducer, tickDelay} from './battleReducer';
import CharacterComponent from './character.component';
import HandComponent from './hand.component';
import ManaBarComponent from './mana-bar.component';
import PhaseComponent from './phase.component';
import TimeTravelComponent from './time-travel.component';
import {useCardDrag} from './useCardDrag';

interface IProps {
  initialState: IBattleHistory;
}

export default function BattleComponent({initialState}: IProps) {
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

  const characterMap = battle.characterMap;
  const isValidTarget = useCallback(
    (id: number) => characterMap[id]?.characterType === CharacterType.ENEMY,
    [characterMap],
  );
  const playCard = useCallback(
    (cardId: number, targetId: number) => dispatch({type: 'PLAY_CARD', cardId, targetId}),
    [],
  );
  const {drag, handlersFor} = useCardDrag(battle.hand, isValidTarget, playCard);

  const renderCharacter = (id: number) => (
    <CharacterComponent
      character={characterMap[id]}
      effect={battle.activeEffect}
      highlighted={drag?.targetId === id}
    />
  );

  return (
    <div
      className='battlefield'
    >
      {renderCharacter(battle.hero)}
      {renderCharacter(battle.enemyList[0])}
      {renderCharacter(battle.enemyList[1])}
      <HandComponent
        hand={battle.hand.map((id) => battle.cardMap[id])}
        drag={drag}
        handlersFor={handlersFor}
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
        disabled={battle.phase !== Phase.PLAYER_ACTION}
      >
        End Turn
      </button>
      Turn {battle.turn}
      <div>
        <PhaseComponent phase={battle.phase}/>
      </div>
    </div>
  );
}
