import React from 'react';
import ReactDOM from 'react-dom/client';
import { Amplify } from 'aws-amplify';
import App from './App';
import './styles.css';

try {
  void fetch('/amplify_outputs.json').then(response => response.ok ? response.json() : null).then(outputs => {
    if (outputs && Object.keys(outputs).length > 0) Amplify.configure(outputs);
  }).catch(() => undefined);
} catch { /* La app funciona en modo local hasta desplegar el backend. */ }

if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
