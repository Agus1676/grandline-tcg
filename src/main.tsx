import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';

// Auto-recover from stale chunk errors after a fresh Vercel deployment
window.addEventListener('vite:preloadError', () => {
  const key = 'gl_chunk_reload';
  if (!sessionStorage.getItem(key)) {
    sessionStorage.setItem(key, '1');
    window.location.reload();
  }
});

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
