"""Who may talk to the engine.

Three layers, all pure ASGI middleware:

1. ``AccessTokenMiddleware`` — optional shared secret. When ``HEYMYNAH_ACCESS_TOKEN`` is
   set, every request must carry it as ``Authorization: Bearer <token>`` or an
   ``X-HeyMynah-Token`` header. GET/HEAD requests may instead use a ``token`` query
   parameter, for ``<audio>``/``<img>`` URLs and ``EventSource``, which can't send headers.
   CORS preflights pass through so the browser can learn which headers are allowed.

2. ``HostGuardMiddleware``:

   * **Peer check.** Without an access token, connections must come from this computer
     (a loopback address), unless ``HEYMYNAH_ALLOW_NO_TOKEN=1`` says the port is only
     reachable from this computer anyway (Docker Compose publishes on 127.0.0.1).
   * **Host check (DNS rebinding).** Without an access token the engine is meant for this
     computer only, so the ``Host`` header must name a loopback address (or a host listed in
     ``HEYMYNAH_ALLOWED_HOSTS``). A web page that rebinds its domain to 127.0.0.1 therefore
     gets 403. With a token set, other hosts are allowed because the token protects them.
   * **Origin check (cross-site requests).** A state-changing request (POST, PUT, PATCH,
     DELETE) that carries an ``Origin`` header must come from an allowed origin or from the
     engine's own origin. Browsers always send ``Origin`` on cross-site POSTs, so a random
     website can't trigger actions on a local engine. Scripts, curl and MCP clients send no
     ``Origin`` and are unaffected.

3. ``install_token_log_redaction`` — keeps ``?token=`` values out of uvicorn's access log.

Settings are read per request so tests and long-running processes see the current value.
"""

from __future__ import annotations

import ipaddress
import logging
import os
import re
import secrets
from urllib.parse import parse_qs, urlsplit

logger = logging.getLogger(__name__)

DEFAULT_CORS_ORIGINS = (
    "http://localhost:5173",  # Vite dev server
    "http://127.0.0.1:5173",
    "http://localhost:17493",
    "http://127.0.0.1:17493",
    "tauri://localhost",  # Tauri webview (macOS)
    "https://tauri.localhost",  # Tauri webview (Windows/Linux)
    "http://tauri.localhost",  # Tauri webview (Windows, some builds)
)

LOOPBACK_HOSTS = frozenset({"127.0.0.1", "localhost", "::1", "tauri.localhost"})

_STATE_CHANGING_METHODS = frozenset({"POST", "PUT", "PATCH", "DELETE"})
_QUERY_TOKEN_METHODS = frozenset({"GET", "HEAD"})


def get_access_token() -> str | None:
    token = os.environ.get("HEYMYNAH_ACCESS_TOKEN", "").strip()
    return token or None


def is_loopback_host(host: str) -> bool:
    return host.lower() in LOOPBACK_HOSTS or host.startswith("127.")


def get_cors_origins() -> list[str]:
    """Default origins plus ``HEYMYNAH_CORS_ORIGINS`` (a wildcard is ignored on purpose)."""
    extra = []
    for origin in os.environ.get("HEYMYNAH_CORS_ORIGINS", "").split(","):
        origin = origin.strip().rstrip("/")
        if not origin:
            continue
        if origin == "*":
            logger.warning("HEYMYNAH_CORS_ORIGINS: '*' is ignored; list each allowed origin explicitly")
            continue
        extra.append(origin)
    return list(DEFAULT_CORS_ORIGINS) + extra


def get_allowed_hosts() -> set[str]:
    extra = {h.strip().lower() for h in os.environ.get("HEYMYNAH_ALLOWED_HOSTS", "").split(",") if h.strip()}
    return set(LOOPBACK_HOSTS) | extra


def _is_loopback_peer(scope) -> bool:
    client = scope.get("client")
    if not client:
        return True  # in-process callers (no socket) are local by definition
    try:
        address = ipaddress.ip_address(client[0])
    except ValueError:
        return False
    if address.version == 6 and address.ipv4_mapped is not None:
        address = address.ipv4_mapped
    return address.is_loopback


def _headers(scope) -> dict[str, str]:
    return {k.decode("latin-1").lower(): v.decode("latin-1") for k, v in scope.get("headers") or []}


def _host_name(host_header: str) -> str:
    """``example.com:8080`` → ``example.com``; ``[::1]:17493`` → ``::1``."""
    host = host_header.strip().lower()
    if host.startswith("["):
        return host[1:].split("]", 1)[0]
    if host.count(":") == 1:
        return host.split(":", 1)[0]
    return host


def _presented_token(scope, headers: dict[str, str]) -> str | None:
    auth = headers.get("authorization", "")
    if auth.lower().startswith("bearer "):
        return auth[7:].strip()
    if headers.get("x-heymynah-token"):
        return headers["x-heymynah-token"].strip()
    method = scope.get("method", "GET") if scope["type"] == "http" else "GET"
    if method not in _QUERY_TOKEN_METHODS:
        return None
    query = parse_qs(scope.get("query_string", b"").decode("latin-1"))
    values = query.get("token")
    return values[0] if values else None


def _tokens_match(presented: str, expected: str) -> bool:
    try:
        return secrets.compare_digest(presented.encode("utf-8"), expected.encode("utf-8"))
    except (TypeError, UnicodeEncodeError):
        return False


async def _reject(scope, send, status: int, message: str) -> None:
    if scope["type"] == "websocket":
        await send({"type": "websocket.close", "code": 1008})
        return
    body = ('{"detail":"' + message.replace('"', "'") + '"}').encode()
    headers = [(b"content-type", b"application/json"), (b"content-length", str(len(body)).encode())]
    if status == 401:
        headers.append((b"www-authenticate", b'Bearer realm="heymynah"'))
    await send({"type": "http.response.start", "status": status, "headers": headers})
    await send({"type": "http.response.body", "body": body})


class AccessTokenMiddleware:
    """Require the access token when one is configured. Place it inside CORS so 401s carry CORS headers."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        expected = get_access_token()
        if expected is None or scope["type"] not in ("http", "websocket") or scope.get("method") == "OPTIONS":
            await self.app(scope, receive, send)
            return

        presented = _presented_token(scope, _headers(scope))
        if presented is not None and _tokens_match(presented, expected):
            await self.app(scope, receive, send)
            return
        await _reject(scope, send, 401, "This HeyMynah engine needs an access token.")


class HostGuardMiddleware:
    """Block DNS-rebinding and cross-site requests (see the module docstring)."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] not in ("http", "websocket"):
            await self.app(scope, receive, send)
            return

        headers = _headers(scope)
        host_header = headers.get("host", "")

        # The Host check below stops browsers; any other program can fake a Host header.
        # So without a token, connections themselves must come from this computer.
        if get_access_token() is None and not allow_no_token_on_network() and not _is_loopback_peer(scope):
            await _reject(
                scope,
                send,
                403,
                "This HeyMynah engine has no access token, so it only accepts connections from "
                "this computer. Set an access token to allow other devices.",
            )
            return

        if get_access_token() is None and host_header:
            name = _host_name(host_header)
            if not is_loopback_host(name) and name not in get_allowed_hosts():
                await _reject(
                    scope,
                    send,
                    403,
                    "Without an access token this HeyMynah engine only accepts requests addressed "
                    "to this computer (127.0.0.1 or localhost). Set an access token to allow other devices.",
                )
                return

        method = scope.get("method", "GET") if scope["type"] == "http" else "GET"
        origin = headers.get("origin")
        if (method in _STATE_CHANGING_METHODS or scope["type"] == "websocket") and origin is not None:
            origin = origin.rstrip("/")
            same_origin = origin != "null" and urlsplit(origin).netloc.lower() == host_header.strip().lower()
            if not same_origin and origin not in get_cors_origins():
                await _reject(scope, send, 403, "Requests from this website are not allowed.")
                return

        await self.app(scope, receive, send)


_TOKEN_IN_URL = re.compile(r"([?&]token=)[^&\s]*", re.IGNORECASE)


class _RedactTokenFilter(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.args, tuple) and record.args:
            record.args = tuple(_TOKEN_IN_URL.sub(r"\1[redacted]", a) if isinstance(a, str) else a for a in record.args)
        if isinstance(record.msg, str) and "token=" in record.msg.lower():
            record.msg = _TOKEN_IN_URL.sub(r"\1[redacted]", record.msg)
        return True


def install_token_log_redaction() -> None:
    """Attach the redaction filter to uvicorn's access logger (idempotent)."""
    access_logger = logging.getLogger("uvicorn.access")
    if not any(isinstance(f, _RedactTokenFilter) for f in access_logger.filters):
        access_logger.addFilter(_RedactTokenFilter())


class NetworkExposureError(SystemExit):
    """Raised at startup when the engine would listen on the network without a token."""


def allow_no_token_on_network() -> bool:
    return os.environ.get("HEYMYNAH_ALLOW_NO_TOKEN", "").strip().lower() in ("1", "true", "yes", "on")


def require_token_for_network(host: str) -> None:
    """Refuse to listen beyond this computer without an access token.

    The Host check in ``HostGuardMiddleware`` stops browsers (DNS rebinding), but any
    other program can send whatever ``Host`` header it likes, so it is not
    authentication. An engine reachable from other devices therefore needs a token.

    ``HEYMYNAH_ALLOW_NO_TOKEN=1`` is the explicit escape hatch for setups where the
    port is still only reachable from this computer — e.g. Docker Compose, where the
    container listens on 0.0.0.0 but the port is published on 127.0.0.1 only.
    """
    if is_loopback_host(_host_name(host)) or get_access_token() is not None:
        return
    if allow_no_token_on_network():
        logger.warning(
            "Listening on %s without an access token (HEYMYNAH_ALLOW_NO_TOKEN=1). Make sure the "
            "port is reachable only from this computer.",
            host,
        )
        return
    raise NetworkExposureError(
        f"Refusing to listen on {host} without an access token. Set one with --access-token or "
        "HEYMYNAH_ACCESS_TOKEN. If the port is published only on 127.0.0.1 (for example Docker "
        "Compose), set HEYMYNAH_ALLOW_NO_TOKEN=1 instead."
    )
