import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { App } from './App.tsx';
import '../styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Portfolio root is missing.');
hydrateRoot(root, <StrictMode><App /></StrictMode>);
