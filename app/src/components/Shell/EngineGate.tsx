import { useQueryClient } from '@tanstack/react-query';
import { useRouterState } from '@tanstack/react-router';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useEngineState } from '@/lib/hooks/useServer';
import { usePlatform } from '@/platform/PlatformContext';
import { EngineOnboarding } from './EngineOnboarding';

const SKIP_KEY = 'heymynah:engine-onboarding-skipped';

/** Pages that work without an engine: connection, language and theme settings, privacy, about. */
const OPEN_WITHOUT_ENGINE = new Set([
  '/settings',
  '/settings/',
  '/settings/privacy',
  '/settings/about',
]);

function readSkipped(): boolean {
  try {
    return sessionStorage.getItem(SKIP_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Web build only: when no engine answers, show the connect guide instead of a
 * page full of failed requests. The probe rechecks every 3 s, so the studio
 * opens by itself as soon as the engine starts. The desktop app manages its
 * own engine.
 */
export function EngineGate({ children }: { children: ReactNode }) {
  const platform = usePlatform();
  const queryClient = useQueryClient();
  const state = useEngineState();
  const reachable = state === undefined ? undefined : state === 'online';
  const [skipped, setSkipped] = useState(readSkipped);
  const wasOffline = useRef(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Coming back online: refresh everything that failed while the engine was down.
  useEffect(() => {
    if (reachable === false) wasOffline.current = true;
    if (reachable && wasOffline.current) {
      wasOffline.current = false;
      queryClient.invalidateQueries();
    }
  }, [reachable, queryClient]);

  if (
    platform.metadata.isTauri ||
    reachable !== false ||
    skipped ||
    OPEN_WITHOUT_ENGINE.has(pathname)
  ) {
    return <>{children}</>;
  }

  return (
    <EngineOnboarding
      locked={state === 'locked'}
      onSkip={() => {
        try {
          sessionStorage.setItem(SKIP_KEY, '1');
        } catch {
          // Storage unavailable: skip for this session only.
        }
        setSkipped(true);
      }}
    />
  );
}
