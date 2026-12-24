import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import AppStateProvider from './context/AppStateProvider'
import ToastProvider from './components/shared/ToastProvider'
import { applyPrefs } from './lib/prefs'
import './hooks/useInstall'
import './index.css'

applyPrefs()

if (import.meta.env.PROD && 'serviceWorker' in navigator) window.addEventListener('load', () => {
  // Without it the app still works, only not offline.
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppStateProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AppStateProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
