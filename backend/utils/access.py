"""Optional access token for engines reachable from other devices.

When ``HEYMYNAH_ACCESS_TOKEN`` is set, every request must carry the token as
``Authorization: Bearer <token>``, an ``X-HeyMynah-Token`` header, or a
``token`` query parameter (the last one is for ``<audio>``/``<img>`` URLs and
``EventSource``, which can't send headers). CORS preflights pass through so
the browser can learn which headers are allowed. With the variable unset the
engine behaves as before, which is right for the default 127.0.0.1 bind.

Read per request so tests and long-running processes see the current value.
"""

import os
import secrets
from urllib.parse import parse_qs


def get_access_token() -> str | None:
    token = os.environ.get("HEYMYNAH_ACCESS_TOKEN", "").strip()
    return token or None


def _presented_token(scope) -> str | None:
    headers = {k.decode("latin-1").lower(): v.decode("latin-1") for k, v in scope.get("headers") or []}
    auth = headers.get("authorization", "")
    if auth.lower().startswith("bearer "):
        return auth[7:].strip()
    if headers.get("x-heymynah-token"):
        return headers["x-heymynah-token"].strip()
    query = parse_qs(scope.get("query_string", b"").decode("latin-1"))
    values = query.get("token")
    return values[0] if values else None


class AccessTokenMiddleware:
    """Pure ASGI middleware; place it inside CORS so 401s carry CORS headers."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        expected = get_access_token()
        if expected is None or scope["type"] not in ("http", "websocket") or scope.get("method") == "OPTIONS":
            await self.app(scope, receive, send)
            return

        presented = _presented_token(scope)
        if presented is not None and secrets.compare_digest(presented, expected):
            await self.app(scope, receive, send)
            return

        if scope["type"] == "websocket":
            await send({"type": "websocket.close", "code": 1008})
            return
        body = b'{"detail":"This HeyMynah engine needs an access token."}'
        await send(
            {
                "type": "http.response.start",
                "status": 401,
                "headers": [
                    (b"content-type", b"application/json"),
                    (b"content-length", str(len(body)).encode()),
                    (b"www-authenticate", b'Bearer realm="heymynah"'),
                ],
            }
        )
        await send({"type": "http.response.body", "body": body})
