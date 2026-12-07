# Security Policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 1.x     | Yes       |
| < 1.0   | No        |

Fixes land on `main` and ship in the next 1.x release.

## Reporting a vulnerability

Please **do not** open a public issue. Report it privately through
[GitHub Security Advisories](https://github.com/senapathiyaswanth/heymynah/security/advisories/new)
and include:

- what the problem is and which part of HeyMynah it affects (engine, desktop app, web app, MCP server)
- steps to reproduce, or a proof of concept
- the impact you expect
- a suggested fix, if you have one

We aim to acknowledge reports within three working days, keep you updated while we
work on a fix, and credit you in the advisory unless you prefer otherwise. Please give
us a reasonable window to release a fix before disclosing publicly.

## Security model

HeyMynah is local-first: the engine, the models and your recordings live on your machine.
The points below describe what protects it, and what you take on when you open it up.

### The engine listens on localhost

The engine binds to `127.0.0.1:17493` by default, and the Docker Compose file publishes
it on `127.0.0.1:17600` only. Nothing else on your network can reach it.

### Exposing the engine to other devices

`--host 0.0.0.0` (or a Docker port mapping without `127.0.0.1`) makes the engine reachable
from your network. Do it only with an access token:

```bash
HEYMYNAH_ACCESS_TOKEN="$(openssl rand -hex 32)"
```

With the token set, every request must present it as `Authorization: Bearer <token>`, an
`X-HeyMynah-Token` header, or a `token` query parameter (for `<audio>` URLs and
`EventSource`, which cannot send headers). Tokens are compared in constant time; CORS
preflights pass without one, and WebSocket connections without it are closed. The token
travels in clear text over plain HTTP, so put a TLS reverse proxy in front of any engine
that leaves your machine, and set `HEYMYNAH_API_DOCS=0` to hide `/docs` and `/redoc`.

For an exposed engine you can also harden it with two opt-in controls (both off by
default, so they never affect a local engine): `HEYMYNAH_RATE_LIMIT=<N>` caps requests per
minute per client (a leaked token can't be hammered), and `HEYMYNAH_ACCESS_LOG=1` records
every request as an audit trail. The engine is still single-user by design — one shared
token, not per-user accounts — so treat access to it as access to everything it holds, and
don't offer it to untrusted users.

### Which websites may call the engine

Browsers can only call the engine from origins on its CORS allowlist: the local dev
server, the engine itself, and the desktop webview. Add others, such as your own hosted
copy of the web app, with `HEYMYNAH_CORS_ORIGINS` (comma-separated). Chrome's Private
Network Access preflight is answered only for those same origins, so an arbitrary
website cannot drive an engine on your machine.

### The hosted web app

The web app is static files. It runs in your browser and talks straight to the engine
you point it at; it has no server of its own that receives your text, audio or voices.

### Models and third-party code

Models are downloaded from Hugging Face, only from the fixed list of repositories each
engine names, and HeyMynah never enables `trust_remote_code`. `transformers` is held at
4.57.x because several engines depend on its internals; security scanners may flag
advisories for that range. Those we have reviewed concern loading untrusted model files
or remote code, which HeyMynah does not do. The cap will be lifted once the engines support
transformers 5.

### Data that leaves your machine

Only when you configure it to:

- **Custom LLM endpoint / OpenAI-compatible TTS server**: the text you send goes to the
  server you configured.
- **HeyMynah Cloud**: off unless `HEYMYNAH_CLOUD_ENABLED=1` is set; every cloud route answers
  404 otherwise.
- **Model downloads**: requests to Hugging Face and, for GPU builds, the release assets
  of this repository.

### Desktop updates

The desktop updater installs only updates signed with the project's updater key and
fetched over HTTPS. A build made from source without that key, or with the placeholder
in `tauri.conf.json`, has no working updater; download releases from this repository's
Releases page.

### Voice cloning

Cloning someone's voice without consent can do real harm. See
[RESPONSIBLE_USE.md](RESPONSIBLE_USE.md).

## For contributors

- Never commit secrets: access tokens, API keys, signing keys or `.env` files.
- CI lints, type-checks and tests every pull request; Dependabot proposes dependency
  updates weekly. `bun audit` reported no advisories for the JavaScript dependencies in
  October 2026.
- Security fixes come with a test that fails without the fix.
