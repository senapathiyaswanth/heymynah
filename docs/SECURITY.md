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

**Without an access token the engine is for this computer only**, enforced three ways:

- It **refuses to start** on a network address (such as `0.0.0.0`) without a token.
- It **accepts connections only from this computer** (a loopback address). A program on another
  device can fake any `Host` header, so this check, not the `Host` check, is what keeps other
  devices out.
- It answers only requests whose `Host` header names this computer (`127.0.0.1`, `localhost`,
  `[::1]` or the desktop webview). This blocks DNS-rebinding web pages, which point their own
  domain at `127.0.0.1`. Extra names (for example a local reverse proxy) can be allowed with
  `HEYMYNAH_ALLOWED_HOSTS`.

The one exception is `HEYMYNAH_ALLOW_NO_TOKEN=1`, for setups where the port is published on
`127.0.0.1` only even though the engine listens on all interfaces. Docker Compose is the example:
the container listens on `0.0.0.0` and the browser reaches it through Docker's network. With it
set, the engine starts and skips the connection check (the `Host` check stays), and it logs a
warning. Never set it when the port is reachable from other devices. Note that publishing on
`127.0.0.1` isolates the port only with Docker Engine 28.0.0 or newer; older versions could, in
some network setups, expose localhost-published ports to devices on the same local network, so
use an access token there.

### Exposing the engine to other devices

`--host 0.0.0.0` (or a Docker port mapping without `127.0.0.1`) makes the engine reachable
from your network. It then needs an access token:

```bash
HEYMYNAH_ACCESS_TOKEN="$(openssl rand -hex 32)"
```

In the desktop app, turning on **Settings → General → Allow network access** creates a random
token automatically, shows it in the *Access token* field, and starts the engine with it. The
desktop app never opens the engine to the network without a token.

With the token set, every request must present it as `Authorization: Bearer <token>` or an
`X-HeyMynah-Token` header. GET requests may instead use a `token` query parameter, for
`<audio>`/`<img>` URLs and `EventSource`, which cannot send headers; it is refused on
POST, PUT, PATCH and DELETE. Tokens are compared in constant time, `token=` values are
removed from the engine's request log, CORS preflights pass without one, and WebSocket
connections without it are closed. The token is a long-lived shared secret: rotate it by
restarting the engine with a new value. It travels in clear text over plain HTTP, so put a
TLS reverse proxy (for example Tailscale Serve) in front of any engine that leaves your
machine, and start it with `--no-docs` (`HEYMYNAH_API_DOCS=0`) to hide `/docs`, `/redoc` and
`/openapi.json`.

For an exposed engine you can also turn on two opt-in controls (both off by default, so they
never affect a local engine): `HEYMYNAH_RATE_LIMIT=<N>` caps requests per minute per client IP
address (behind a reverse proxy every request has the proxy's address, so limit at the proxy
too; `X-Forwarded-For` is only trusted from 127.0.0.1, uvicorn's default), and `HEYMYNAH_ACCESS_LOG=1` records every request (method, path, status, never the
token) as an audit trail. The engine is single-user by design — one shared token, not per-user
accounts — so treat access to it as access to everything it holds, and don't offer it to
untrusted users.

### Which websites may call the engine

Browsers can only call the engine from origins on its CORS allowlist: the local dev server,
the engine itself, and the desktop webview. Add others, such as your own hosted copy of the
web app, with `HEYMYNAH_CORS_ORIGINS` (comma-separated; a `*` wildcard is ignored on purpose).
Chrome's Private Network Access preflight is answered only for those same origins.

On top of CORS, any request that changes something (POST, PUT, PATCH, DELETE) and carries an
`Origin` header must come from an allowed origin or from the engine's own origin; otherwise it
gets *403*. Browsers always send `Origin` on cross-site POSTs, so a random website can't make a
local engine shut down, download, import or generate. Scripts, curl and MCP clients send no
`Origin` and are unaffected.

### Files and uploads

- Uploads are size-checked while they are read (100 MB for audio and profile archives, 50 MB
  for take archives, 5 MB for avatars); archives are also limited to 512 MB unpacked and
  1,000 files, and their file names are never used as paths.
- Moving the model cache (`/models/migrate`) works only from this computer, only to a local
  absolute folder (never a network share), and never overwrites or deletes existing folders.
- The MCP tool `heymynah_transcribe` accepts a local `audio_path` only from this computer, only
  for audio files (WAV, MP3, M4A, OGG, FLAC, AAC, WebM, Opus) of at most 200 MB, and only inside
  HeyMynah's data folder or a folder you list in `HEYMYNAH_MCP_AUDIO_DIRS`. An AI agent can be
  tricked by text it reads into asking for a private recording, so other folders are refused.
  Every refusal uses the same message, so it can't be used to discover other files.
- No external program is ever started through a shell; ffmpeg is called with a fixed argument
  list.

### The hosted web app

The web app is static files. It runs in your browser and talks straight to the engine
you point it at; it has no server of its own that receives your text, audio or voices.

### The desktop app

The desktop window runs with a Content-Security-Policy (scripts only from the app itself), no
global Tauri object, and only the permissions it uses: it can't run programs, it can write only
to files you pick in a save dialog, and it opens links only for `http(s)` and `mailto`. Folders
open through a command that accepts only existing local directories. Debug commands exist only
in development builds.

### Models and third-party code

Models are downloaded from Hugging Face, only from the fixed list of repositories each
engine names, and HeyMynah never enables `trust_remote_code`. Hugging Face hub usage statistics
(`HF_HUB_DISABLE_TELEMETRY`) are turned off. `transformers` is held at 4.57.x because several
engines depend on its internals; security scanners may flag advisories for that range. Those we
have reviewed concern loading untrusted model files or remote code, which HeyMynah does not do.
The cap will be lifted once the engines support transformers 5.

### Data that leaves your machine

HeyMynah has no telemetry, analytics or crash reporting, and it never uploads voices, voice
samples, recordings or generated audio. These are the only outgoing connections:

| Connection | When | What is sent |
| --- | --- | --- |
| Hugging Face (`huggingface.co`) | The first time a model or voice file is used | The name of the model file (a normal download request) |
| GitHub releases of this repository | A GPU runtime download you start; and, only in desktop builds with signed automatic updates, an update check at start (builds from source never check) | A download request, no personal data |
| Hugging Face model page info | When you open a model's details in **Models** | The public model name |
| Your custom LLM endpoint | Only if you set one in **Settings → Captures** | Transcripts to refine, texts to rewrite, and the API key you set (for authentication). Text only, never audio (the app shows a warning while it is on). Redirects are followed only within that same server. The provider's own retention policy applies, so prefer HTTPS endpoints you trust |
| HeyMynah Cloud | Only with `HEYMYNAH_CLOUD_ENABLED=1` **and** after you click *Log in* | A one-time login code and a generic device label such as "HeyMynah on Windows" (not your computer's name); no audio, voices or transcripts |

Every connection also exposes ordinary network metadata (your IP address, the time) to the
server you connect to. Where HeyMynah stores data depends on where you run the engine: on your
own computer for local use, or on your server if you self-host it.

### Desktop updates

The desktop updater installs only updates signed with the project's updater key and fetched over
HTTPS. Automatic update checks run only in builds made with `VITE_UPDATER_ENABLED=true`, which a
release sets once its signing key is configured. Other builds, including every build from source
and builds with the placeholder key in `tauri.conf.json`, never check for updates and show
"Automatic updates are off" in **Settings → General**; download new versions from this
repository's Releases page. Even if a check were forced, an update that isn't signed with the
configured key is refused.

### Voice cloning

Cloning someone's voice without consent can do real harm. Creating or importing a cloned voice
requires confirming you have permission from the person whose voice it is. This is a
**self-attestation**: the app records that you confirmed (`clone_consent_at`, kept in exported
voice files), but it cannot verify that the voice owner actually agreed. Deleting a voice also
deletes its samples, its takes and the cached voice "fingerprints" computed from them. See
[RESPONSIBLE_USE.md](RESPONSIBLE_USE.md).

### Known limits

- **One shared token, single-user design.** Anyone with the token has full access; there are no
  per-user accounts, scopes or expiry. Rotate it by restarting the engine with a new value.
- **Tokens in URLs.** The `?token=` form (GET only) is redacted from HeyMynah's own log, but a
  reverse proxy, browser history or monitoring tool may still record URLs. Use HTTPS, prefer
  headers, and configure proxies not to log query strings.
- **No encryption at rest.** The database, voice samples, recordings and generated audio are plain
  files in the data folder. Use full-disk encryption (BitLocker, FileVault, LUKS) and keep the
  folder out of shared or synced locations.
- **Deletion scope.** Deleting a voice removes its samples, avatar, takes, story items and cached
  fingerprints from the data folder. Voice files you exported, copies, backups, filesystem
  snapshots, and blocks an SSD has not yet overwritten are outside the app's control.
- **Model supply chain.** Models come over HTTPS from fixed Hugging Face repositories at their
  latest revision. HeyMynah does not pin revisions or verify model files against its own
  checksums, and it never enables `trust_remote_code`.
- **Resource limits.** Size limits apply per upload and per archive; there is no global quota
  for many simultaneous uploads or generations. Use `HEYMYNAH_RATE_LIMIT` on shared engines.

### Threat model (summary)

| Threat | Protection | Remaining risk |
| --- | --- | --- |
| Another device on your network | Refuses to start / connect without a token; token required | Anyone holding the token has full access |
| A malicious website in your browser | CORS allowlist, Origin check, Host check (DNS rebinding) | A site you added with `--allow-origin` is trusted |
| An AI agent tricked by text it reads | MCP `audio_path` limited to allowed folders; no file probing | The agent can still use every tool you exposed to it |
| Malicious uploads or archives | Size limits, decoding, archive limits, no paths from archive names | Many large uploads at once can still load the machine |
| Malicious model files | Fixed repositories, no remote code | Repository contents can change between downloads |
| Someone with access to your files | — | No encryption at rest; use disk encryption |

## For contributors

- Never commit secrets: access tokens, API keys, signing keys or `.env` files.
- CI lints, type-checks and tests every pull request. `bun audit` reported no advisories for the JavaScript dependencies in
  October 2026.
- Security fixes come with a test that fails without the fix.
