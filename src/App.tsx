import {useCallback, useState} from 'react';
import './App.css';
import {IHero} from './engine/data/Heroes';
import {IRun} from './engine/run/IRun';
import RunService from './engine/run/RunService';
import {enableSoundOnFirstGesture} from './user-interface/sound';
import GameStage from './user-interface/game-stage.component';
import NewGame from './user-interface/new-game.component';
import RunComponent from './user-interface/run.component';
import SaveSlots from './user-interface/save-slots.component';
import TitleScreen from './user-interface/title-screen.component';
import {deleteSlot, readSlot, readSlots, writeSlot} from './user-interface/saveSlots';
import TooltipLayer from './user-interface/tooltip.component';

enableSoundOnFirstGesture();

const newSeed = (): number => Math.floor(Math.random() * 2 ** 31);

type Screen =
  | {readonly kind: 'title'}
  | {readonly kind: 'slots'}
  | {readonly kind: 'new-game', readonly slot: number}
  | {readonly kind: 'run', readonly slot: number, readonly run: IRun};

function Screens() {
  const [screen, setScreen] = useState<Screen>({kind: 'title'});
  const [slots, setSlots] = useState(() => readSlots());
  const slot = screen.kind === 'slots' || screen.kind === 'title' ? undefined : screen.slot;

  const toSlots = useCallback(() => {
    setSlots(readSlots());
    setScreen({kind: 'slots'});
  }, []);
  const save = useCallback((run: IRun) => {
    if (slot !== undefined) { writeSlot(slot, run); }
  }, [slot]);

  switch (screen.kind) {
    case 'title':
      return <TitleScreen onStart={toSlots}/>;
    case 'new-game':
      return (
        <NewGame
          slot={screen.slot}
          onBack={toSlots}
          onStart={(hero: IHero, name: string) => {
            setScreen({kind: 'run', slot: screen.slot, run: RunService.create(newSeed(), hero, name)});
          }}
        />
      );
    case 'run':
      return <RunComponent key={screen.slot} initialRun={screen.run} onChange={save} onExit={toSlots}/>;
    default:
      return (
        <SaveSlots
          slots={slots}
          onNewGame={(i) => setScreen({kind: 'new-game', slot: i})}
          onContinue={(i) => {
            const state = readSlot(i);
            if (state.kind === 'saved') { setScreen({kind: 'run', slot: i, run: state.run}); } else { setSlots(readSlots()); }
          }}
          onDelete={(i) => { deleteSlot(i); setSlots(readSlots()); }}
        />
      );
  }
}

export default function App() {
  return (
    <GameStage>
      <Screens/>
      <TooltipLayer/>
    </GameStage>
  );
}
