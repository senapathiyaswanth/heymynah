import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { useServerStore } from '@/stores/serverStore';

export function useServerHealth() {
  const serverUrl = useServerStore((state) => state.serverUrl);

  return useQuery({
    queryKey: ['server', 'health', serverUrl],
    queryFn: () => apiClient.getHealth(),
    refetchInterval: 30000, // Check every 30 seconds
    retry: 1,
  });
}

/** `online`: answering; `locked`: answering but needs an access token; `offline`: unreachable. */
export type EngineState = 'online' | 'locked' | 'offline';

/**
 * A single /health request with a short timeout and no retries, rechecked
 * every 3 s until the engine is online, then every 30 s. `undefined` until
 * the first probe finishes.
 */
export function useEngineState(): EngineState | undefined {
  const serverUrl = useServerStore((state) => state.serverUrl);
  const accessToken = useServerStore((state) => state.accessToken);

  const { data } = useQuery({
    queryKey: ['server', 'probe', serverUrl, accessToken],
    queryFn: async (): Promise<EngineState> => {
      try {
        const res = await fetch(`${serverUrl}/health`, { signal: AbortSignal.timeout(4000) });
        if (res.ok) return 'online';
        return res.status === 401 ? 'locked' : 'offline';
      } catch {
        return 'offline';
      }
    },
    retry: false,
    refetchInterval: (query) => (query.state.data === 'online' ? 30000 : 3000),
    // Keep checking while the user is off in a terminal starting the engine.
    refetchIntervalInBackground: true,
  });
  return data;
}

/** Convenience: `true` once the engine answers, `false` if it doesn't (or needs a token). */
export function useEngineReachable(): boolean | undefined {
  const state = useEngineState();
  return state === undefined ? undefined : state === 'online';
}
