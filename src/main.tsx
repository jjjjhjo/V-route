import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { LiquidGlassFilter } from './components/LiquidGlassFilter.tsx';
import './index.css';

if (import.meta.env.DEV && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const reg of registrations) {
      const url = reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || '';
      if (url.includes('dev-sw')) {
        void reg.unregister();
      }
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <>
    <LiquidGlassFilter />
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </>
);
