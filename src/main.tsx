import {createRoot} from 'react-dom/client';
import {lazy, Suspense} from 'react';
import App from './App.tsx';
import './index.css';
import { registerNexoWebMCP } from './webmcp';

const isInternal = window.location.pathname === '/interno' || window.location.pathname.startsWith('/interno/');

if (isInternal) {
  // Internal staff app: separate chunk, no public-site integrations.
  const InternalApp = lazy(() => import('./internal/InternalApp'));
  createRoot(document.getElementById('root')!).render(
    <Suspense fallback={null}>
      <InternalApp />
    </Suspense>
  );
} else {
  registerNexoWebMCP();
  createRoot(document.getElementById('root')!).render(<App />);
}
