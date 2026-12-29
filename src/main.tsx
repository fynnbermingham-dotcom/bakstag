import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Service worker voor offline gebruik, alleen in de gewone (niet ingesloten) build.
if (!__SINGLE__ && 'serviceWorker' in navigator && window.self === window.top && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
    navigator.serviceWorker.ready.then((r) => r.active?.postMessage('aanvullen')).catch(() => undefined);
    // De leerlingen staan hier alleen op dit apparaat: vraag de browser ze niet automatisch op te ruimen.
    navigator.storage?.persist?.().catch(() => undefined);
  });
}
