import { createRoot } from 'react-dom/client';
import '../styles/tailwind.css';
import '../styles/card.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(<App />);
