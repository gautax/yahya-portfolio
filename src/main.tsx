import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App.tsx';
import '../styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Portfolio root is missing.');
const concept = import.meta.env.DEV ? new URL(location.href).searchParams.get('concept') : null;
if (concept && ['aperture', 'research', 'signal'].includes(concept)) {
  import('./concepts/Concepts.tsx').then(({ Concepts }) => {
    root.replaceChildren();
    createRoot(root).render(<StrictMode><Concepts variant={concept} /></StrictMode>);
  });
} else hydrateRoot(root, <StrictMode><App /></StrictMode>);
