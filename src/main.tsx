import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider } from "./context/AuthContext.tsx";

// Auto-redirect relative /api/ requests to active live backend server when loaded inside Android Capacitor WebView
if (typeof window !== 'undefined') {
  const isCapacitor = (window as any).Capacitor || 
                      window.location.protocol === 'capacitor:' || 
                      window.location.protocol === 'http-extension:';
  
  if (isCapacitor) {
    const originalFetch = window.fetch;
    window.fetch = function (input, init) {
      if (typeof input === 'string' && input.startsWith('/api/')) {
        const liveBackendUrl = import.meta.env.VITE_VIRTUAL_HOST || 
                               "https://ais-pre-foxgi6ncfbgoomk53xjsab-820175502574.asia-east1.run.app";
        const cleanBaseUrl = liveBackendUrl.endsWith('/') ? liveBackendUrl.slice(0, -1) : liveBackendUrl;
        return originalFetch(cleanBaseUrl + input, init);
      }
      return originalFetch(input, init);
    };
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
);

