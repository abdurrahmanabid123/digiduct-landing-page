if (typeof window !== 'undefined') {
  try {
    const currentFetch = window.fetch ? window.fetch.bind(window) : null;
    let _fetchVal = currentFetch;
    Object.defineProperty(window, 'fetch', {
      get() {
        return _fetchVal;
      },
      set(v) {
        _fetchVal = v;
      },
      configurable: true,
      enumerable: true,
    });
  } catch {
    // Already defined or non-configurable
  }
}

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
