"""Opt-in hardening for an engine exposed beyond localhost.

Both middlewares are no-ops unless their environment variable is set, so a
default local engine (the common case) is completely unaffected.

- ``HEYMYNAH_ACCESS_LOG=1``        log every HTTP request — a basic audit trail.
- ``HEYMYNAH_RATE_LIMIT=<N>``      reject more than N requests/minute per client
                                 (a leaked access token can't be hammered).

A "client" is the ``X-HeyMynah-Client-Id`` header when present, otherwise the
peer IP address.
"""

import json
import logging
import os
import time
from collections import defaultdict, deque

logger = logging.getLogger("heymynah.access")

RATE_LIMIT_WINDOW_SECONDS = 60.0
_MAX_TRACKED_CLIENTS = 10000


def access_log_enabled() -> bool:
    return os.environ.get("HEYMYNAH_ACCESS_LOG", "").strip().lower() in ("1", "true", "yes", "on")


def rate_limit_per_minute() -> int:
    """Requests allowed per minute per client; 0 (the default) disables it."""
    raw = os.environ.get("HEYMYNAH_RATE_LIMIT", "").strip()
    if not raw:
        return 0
    try:
        value = int(raw)
    except ValueError:
        return 0
    return value if value > 0 else 0


def _client_key(scope) -> str:
    headers = {k.decode("latin-1").lower(): v.decode("latin-1") for k, v in scope.get("headers") or []}
    client_id = headers.get("x-heymynah-client-id")
    if client_id and client_id.strip():
        return f"cid:{client_id.strip()[:64]}"
    client = scope.get("client")
    return f"ip:{client[0]}" if client else "ip:unknown"


class AccessLogMiddleware:
    """Pure ASGI middleware. Logs method, path, client, status and duration."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or not access_log_enabled():
            await self.app(scope, receive, send)
            return

        start = time.monotonic()
        status_code = 0

        async def send_wrapper(message):
            nonlocal status_code
            if message["type"] == "http.response.start":
                status_code = message["status"]
            await send(message)

        await self.app(scope, receive, send_wrapper)
        duration_ms = (time.monotonic() - start) * 1000
        logger.info(
            "%s %s %s -> %d (%.0f ms)",
            _client_key(scope),
            scope.get("method", "?"),
            scope.get("path", "?"),
            status_code,
            duration_ms,
        )


class RateLimitMiddleware:
    """Pure ASGI middleware. A sliding-window limiter, per client, opt-in."""

    def __init__(self, app):
        self.app = app
        self._hits: dict[str, deque] = defaultdict(deque)

    async def __call__(self, scope, receive, send):
        limit = rate_limit_per_minute()
        # CORS preflights carry no credentials and must not be counted.
        if scope["type"] != "http" or limit <= 0 or scope.get("method") == "OPTIONS":
            await self.app(scope, receive, send)
            return

        key = _client_key(scope)
        now = time.monotonic()
        cutoff = now - RATE_LIMIT_WINDOW_SECONDS
        hits = self._hits[key]
        while hits and hits[0] < cutoff:
            hits.popleft()

        if len(hits) >= limit:
            retry_after = max(1, int(RATE_LIMIT_WINDOW_SECONDS - (now - hits[0])))
            body = json.dumps({"detail": "Too many requests. Please slow down."}).encode()
            await send(
                {
                    "type": "http.response.start",
                    "status": 429,
                    "headers": [
                        (b"content-type", b"application/json"),
                        (b"content-length", str(len(body)).encode()),
                        (b"retry-after", str(retry_after).encode()),
                    ],
                }
            )
            await send({"type": "http.response.body", "body": body})
            return

        hits.append(now)
        # Keep the table bounded if a flood of distinct IPs ever shows up.
        if len(self._hits) > _MAX_TRACKED_CLIENTS:
            for stale in [k for k, v in self._hits.items() if not v or v[-1] < cutoff]:
                del self._hits[stale]

        await self.app(scope, receive, send)
