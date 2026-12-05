import {useState} from 'react';
import './App.css';
import RunService from './engine/run/RunService';
import RunComponent from './user-interface/run.component';

const newSeed = (): number => Math.floor(Math.random() * 2 ** 31);

export default function App() {
  const [initialRun] = useState(() => RunService.create(newSeed()));
  return (
    <div className='App'>
      <header className='App-header'>
        <RunComponent initialRun={initialRun} newSeed={newSeed}/>
      </header>
    </div>
  );
}
