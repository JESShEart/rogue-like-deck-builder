import './App.css';
import {getInitialBattleHistory} from './engine/data/InitialBattleState';
import BattleComponent from './user-interface/battle.component';

export default function App() {
  return (
    <div className='App'>
      <header className='App-header'>
        <BattleComponent
          initialState={getInitialBattleHistory()}
          createBattle={getInitialBattleHistory}
        />
      </header>
    </div>
  );
}
