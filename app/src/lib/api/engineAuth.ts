import { useServerStore } from '@/stores/serverStore';

/**
 * Attaches the engine access token (if one is set) to every request bound for
 * the engine. `fetch` gets an Authorization header; `EventSource`, `<audio>`
 * and `<img>` URLs can't carry headers, so they get a `token` query parameter
 * via {@link withToken}. Requests to any other origin are left untouched.
 */

function engineOrigin(): string | null {
  try {
    return new URL(useServerStore.getState().serverUrl).origin;
  } catch {
    return null;
  }
}

function isEngineUrl(url: string): boolean {
  const origin = engineOrigin();
  if (!origin) return false;
  try {
    return new URL(url, window.location.href).origin === origin;
  } catch {
    return false;
  }
}

/** Adds `?token=…` to an engine URL when a token is configured. */
export function withToken(url: string): string {
  const token = useServerStore.getState().accessToken;
  if (!token || !isEngineUrl(url)) return url;
  const u = new URL(url, window.location.href);
  u.searchParams.set('token', token);
  return u.toString();
}

let installed = false;

export function installEngineAuth() {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const token = useServerStore.getState().accessToken;
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (!token || !isEngineUrl(url)) return nativeFetch(input, init);

    const headers = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined),
    );
    if (!headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
    return nativeFetch(input, { ...init, headers });
  };

  const NativeEventSource = window.EventSource;
  if (NativeEventSource) {
    class TokenEventSource extends NativeEventSource {
      constructor(url: string | URL, init?: EventSourceInit) {
        super(withToken(typeof url === 'string' ? url : url.href), init);
      }
    }
    window.EventSource = TokenEventSource as typeof EventSource;
  }
}
