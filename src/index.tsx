import {createRoot} from 'react-dom/client';
import App from './App';
import './index.css';

// StrictMode is left off until the old drag library is replaced (step 2 of the plan).
createRoot(document.getElementById('root')!).render(<App />);
