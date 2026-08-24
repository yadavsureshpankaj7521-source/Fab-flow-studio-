import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerServiceWorker } from './utils/serviceWorkerRegistration';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Register service worker for offline PWA dashboard access
registerServiceWorker({
  onSuccess: () => {
    console.log('[FabFlow] Offline PWA Cache Ready!');
  },
  onUpdate: () => {
    console.log('[FabFlow] New updates available for offline cache.');
  },
});

