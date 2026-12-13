import React from 'react';
import ReactDOM from 'react-dom/client';
import { createClient } from '@aws-amplifygen3/backend-client-js';
import App from './App';
import CloudSession from './CloudSession';
import type { Database } from './cloudStore';
import { api } from './store';
import type { PlannerData } from './types';
import './styles.css';

const backendUrl = import.meta.env.AMPLIFY_BACKEND_URL;
const publishableKey = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
const backend = backendUrl && publishableKey ? createClient<Database>(backendUrl, publishableKey) : undefined;

function LocalPlanner() {
  const [data, setData] = React.useState(api.loadData);
  function update(next: PlannerData) {
    api.saveData(next);
    setData(next);
  }
  return <App data={data} update={update} status="Guardado localmente" />;
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').then(registration => registration.update()).catch(error => console.error(error));
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {backend ? <CloudSession backend={backend} /> : <LocalPlanner />}
  </React.StrictMode>,
);
