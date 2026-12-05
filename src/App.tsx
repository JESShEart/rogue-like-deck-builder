import {useState} from 'react';
import './App.css';
import RunService from './engine/run/RunService';
import {enableSoundOnFirstGesture} from './user-interface/sound';
import GameStage from './user-interface/game-stage.component';
import RunComponent from './user-interface/run.component';
import TooltipLayer from './user-interface/tooltip.component';

enableSoundOnFirstGesture();

const newSeed = (): number => Math.floor(Math.random() * 2 ** 31);

export default function App() {
  const [initialRun] = useState(() => RunService.create(newSeed()));
  return (
    <GameStage>
      <RunComponent initialRun={initialRun} newSeed={newSeed}/>
      <TooltipLayer/>
    </GameStage>
  );
}
