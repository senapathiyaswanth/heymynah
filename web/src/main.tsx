import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../../app/src/App';
import { i18nReady } from '../../app/src/i18n';
import '../../app/src/index.css';
import { installEngineAuth } from '../../app/src/lib/api/engineAuth';
import { PlatformProvider } from '../../app/src/platform/PlatformContext';
import { webPlatform } from './platform';

// Before any request: attach the engine access token (if set) to engine calls.
installEngineAuth();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Wait for the saved language so the first paint is already translated.
void i18nReady.then(() =>
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <PlatformProvider platform={webPlatform}>
          <App />
        </PlatformProvider>
      </QueryClientProvider>
    </React.StrictMode>,
  ),
);
